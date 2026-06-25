import * as pdfjsLib from 'pdfjs-dist'
import mammoth from 'mammoth'
import { parseTextToSections } from '../utils/sectionParser'
import { matchSectionTitle } from '../utils/resumeStructured'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export async function parseResumeFile(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'pdf' || file.type === 'application/pdf') return parseResumePDFStructured(file)
  if (ext === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return parseResumeDOCX(file)
  }
  throw new Error('UNSUPPORTED_FORMAT')
}

export async function parseResumePDF(file) {
  const result = await parseResumePDFStructured(file)
  return result.text
}

export async function parseResumePDFStructured(file) {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const pages = []
  const allLines = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const viewport = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()
    const rawBlocks = []

    for (let bi = 0; bi < content.items.length; bi++) {
      const item = content.items[bi]
      if (!item.str?.trim()) continue
      const tx = item.transform
      const fontSize = item.height || Math.abs(tx[3]) || 12
      rawBlocks.push({
        index: bi,
        text: item.str,
        x: tx[4],
        y: viewport.height - tx[5],
        fontSize,
        fontName: item.fontName || 'sans-serif',
        width: item.width || fontSize * item.str.length * 0.5,
        color: rgbFromPdfItem(item),
        bold: (item.fontName || '').toLowerCase().includes('bold'),
        italic: (item.fontName || '').toLowerCase().includes('italic') || (item.fontName || '').toLowerCase().includes('oblique'),
        pageNum,
        role: null,
        sectionId: null,
      })
    }

    const lines = groupBlocksIntoLines(rawBlocks)
    allLines.push(...lines)
    pages.push({ width: viewport.width, height: viewport.height, blocks: rawBlocks, lines })
  }

  const fullText = allLines.map((l) => l.text).join('\n')
  const structured = parseTextToSections(fullText)
  assignBlockMetadata(pages, structured)

  const preserveable = pages.some((p) => p.blocks.length > 5) && structured.sections.length >= 2

  return {
    text: fullText,
    structured,
    formatData: {
      sourceType: 'pdf',
      preserveable,
      pages,
      headerLayout: detectHeaderLayout(pages[0]),
      styles: extractDominantStyles(pages),
      sectionBlockMap: buildSectionBlockMap(pages),
    },
    preserveable,
  }
}

function groupBlocksIntoLines(blocks) {
  const sorted = [...blocks].sort((a, b) => a.y - b.y || a.x - b.x)
  const lines = []
  for (const block of sorted) {
    const existing = lines.find((l) => Math.abs(l.y - block.y) < 4)
    if (existing) {
      existing.blocks.push(block)
      existing.text += (existing.text.endsWith('-') ? '' : ' ') + block.text
      existing.y = (existing.y + block.y) / 2
    } else {
      lines.push({ y: block.y, x: block.x, blocks: [block], text: block.text })
    }
  }
  return lines.sort((a, b) => a.y - b.y)
}

function assignBlockMetadata(pages, structured) {
  let currentSectionId = 'header'

  for (const page of pages) {
    for (const line of page.lines || []) {
      const matched = matchSectionTitle(line.text)
      if (matched) {
        currentSectionId = matched.id
        for (const b of line.blocks) {
          b.role = 'section-header'
          b.sectionId = matched.id
        }
        continue
      }
      if (line.y < page.height * 0.2 && page === pages[0]) {
        assignHeaderRoles(line, structured.header)
      } else {
        for (const b of line.blocks) {
          b.sectionId = currentSectionId
          b.role = b.role || 'section-body'
        }
      }
    }
  }

  const skillsSec = structured.sections.find((s) => s.id === 'skills')
  if (skillsSec) {
    const skillBlocks = pages.flatMap((p) => p.blocks.filter((b) => b.sectionId === 'skills'))
    const xSpread = skillBlocks.length > 1 ? Math.max(...skillBlocks.map((b) => b.x)) - Math.min(...skillBlocks.map((b) => b.x)) : 0
    skillsSec.metadata = { layout: xSpread > 100 ? 'two-column' : 'single', hasProgressBars: skillBlocks.some((b) => /[█▓░]|\d{1,3}%/.test(b.text)) }
  }
}

function assignHeaderRoles(line, header) {
  for (const b of line.blocks) {
    if (b.fontSize > 18 || (b.bold && b.fontSize > 14)) { b.role = 'name'; b.sectionId = 'header' }
    else if (b.italic) { b.role = 'subtitle'; b.sectionId = 'header' }
    else if (line.text.includes('@')) { b.role = 'contact-email'; b.sectionId = 'header' }
    else if (/\d{3}/.test(line.text)) { b.role = 'contact-phone'; b.sectionId = 'header' }
    else if (!b.role) { b.role = 'contact-other'; b.sectionId = 'header' }
  }
}

function detectHeaderLayout(page) {
  if (!page) return { alignment: 'left', hasIcons: false }
  const headerBlocks = page.blocks.filter((b) => b.y < page.height * 0.2)
  const avgX = headerBlocks.length ? headerBlocks.reduce((s, b) => s + b.x, 0) / headerBlocks.length : 0
  return {
    alignment: Math.abs(avgX - page.width / 2) < page.width * 0.15 ? 'center' : 'left',
    hasIcons: false,
    nameStyle: headerBlocks.find((b) => b.role === 'name') || null,
    subtitleStyle: headerBlocks.find((b) => b.role === 'subtitle') || null,
  }
}

function buildSectionBlockMap(pages) {
  const map = {}
  for (const page of pages) {
    for (const block of page.blocks) {
      const sid = block.sectionId || 'unknown'
      if (!map[sid]) map[sid] = []
      map[sid].push({ pageNum: block.pageNum, index: block.index, role: block.role })
    }
  }
  return map
}

export async function parseResumeDOCX(file) {
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.convertToHtml({ arrayBuffer })
  const html = result.value
  const text = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim()
  const structured = parseTextToSections(text)
  return {
    text, structured,
    formatData: { sourceType: 'docx', preserveable: html.length > 50, htmlTemplate: html, styles: extractStylesFromHtml(html), headerLayout: { alignment: 'left' } },
    preserveable: html.length > 50,
  }
}

export function parseResumeText(text) {
  const structured = parseTextToSections(text)
  return {
    text, structured,
    formatData: { sourceType: 'text', preserveable: true, styles: { fontFamily: 'Georgia, serif', primaryColor: '#1a1a1a', accentColor: '#2563eb', fontSize: 11, lineHeight: 1.6 }, headerLayout: { alignment: 'center' } },
    preserveable: true,
  }
}

function rgbFromPdfItem(item) {
  if (item.color?.length >= 3) {
    const [r, g, b] = item.color
    return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`
  }
  return '#1a1a1a'
}

function extractDominantStyles(pages) {
  const allBlocks = pages.flatMap((p) => p.blocks)
  if (!allBlocks.length) return {}
  const fontCounts = {}
  let maxFontSize = 12
  let nameColor = '#1a1a1a'
  for (const b of allBlocks) {
    fontCounts[b.fontName] = (fontCounts[b.fontName] || 0) + 1
    if (b.fontSize > maxFontSize) maxFontSize = b.fontSize
    if (b.role === 'name') nameColor = b.color
  }
  const dominantFont = Object.entries(fontCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'sans-serif'
  const secHeader = allBlocks.find((b) => b.role === 'section-header')
  return {
    fontFamily: mapPdfFont(dominantFont),
    primaryColor: nameColor,
    accentColor: secHeader?.color || nameColor,
    headingFontSize: maxFontSize,
    bodyFontSize: 11,
    lineHeight: 1.5,
    sectionHeaderStyle: { bold: true, underline: true, fontSize: secHeader?.fontSize || 12 },
  }
}

function mapPdfFont(pdfFont) {
  const lower = pdfFont.toLowerCase()
  if (lower.includes('times') || lower.includes('garamond')) return 'Times New Roman, Garamond, serif'
  if (lower.includes('georgia')) return 'Georgia, serif'
  return 'Arial, Helvetica, sans-serif'
}

function extractStylesFromHtml(html) {
  const fontMatch = html.match(/font-family:\s*([^;'"]+)/i)
  return { fontFamily: fontMatch?.[1]?.trim() || 'Calibri, Arial, sans-serif', primaryColor: '#1a1a1a', accentColor: '#2563eb', fontSize: 11, lineHeight: 1.5 }
}
