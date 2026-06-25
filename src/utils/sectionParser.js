import {
  createResumeDocument, createSection, matchSectionTitle, SECTION_TYPES,
} from './resumeStructured.js'

export function parseTextToSections(text) {
  const doc = createResumeDocument()
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return doc

  let lineIdx = 0
  doc.header.name = lines[0] || ''

  if (lines[1] && !matchSectionTitle(lines[1])) {
    if (isContactLine(lines[1])) {
      doc.header.contact = parseContactLine(lines[1])
      lineIdx = 2
    } else {
      doc.header.subtitle = lines[1]
      if (lines[2] && isContactLine(lines[2])) {
        doc.header.contact = parseContactLine(lines[2])
        lineIdx = 3
      } else {
        lineIdx = 2
      }
    }
  } else {
    lineIdx = 1
  }

  let currentSection = null
  let sectionLines = []

  const flushSection = () => {
    if (!currentSection) return
    doc.sections.push(createSection({
      id: currentSection.id,
      title: currentSection.title,
      type: currentSection.type,
      content: parseSectionContent(currentSection, sectionLines),
      metadata: currentSection.metadata || {},
    }))
    sectionLines = []
    currentSection = null
  }

  for (let i = lineIdx; i < lines.length; i++) {
    const matched = matchSectionTitle(lines[i])
    if (matched) {
      flushSection()
      currentSection = matched
    } else {
      sectionLines.push(lines[i])
    }
  }
  flushSection()

  if (!doc.sections.length && lines.length > lineIdx) {
    doc.sections.push(createSection({ id: 'summary', title: 'Summary', type: SECTION_TYPES.PARAGRAPH, content: lines.slice(lineIdx).join('\n') }))
  }
  return doc
}

function isContactLine(line) {
  return /[@+]|\d{3}[-.\s]?\d{3}|linkedin/i.test(line)
}

function parseContactLine(line) {
  const email = line.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0] || ''
  const phone = line.match(/[+]?[\d\s().-]{7,}/)?.[0]?.trim() || ''
  const linkedin = line.match(/linkedin\.com\/[\w\-/]+/i)?.[0] || ''
  const location = line.replace(email, '').replace(phone, '').replace(linkedin, '').replace(/[|•·,]/g, ' ').trim()
  return { email, phone, location, linkedin }
}

function parseSectionContent(section, lines) {
  const text = lines.join('\n')
  switch (section.type) {
    case SECTION_TYPES.EXPERIENCE_LIST: return parseExperienceLines(lines)
    case SECTION_TYPES.EDUCATION_LIST: return parseEducationLines(lines)
    case SECTION_TYPES.SKILL_GRID: return parseSkillGrid(lines)
    case SECTION_TYPES.TAG_LIST: return lines.join(', ').split(/[,;|•]/).map((s) => s.trim()).filter(Boolean)
    case SECTION_TYPES.LIST: return lines.filter(Boolean)
    case SECTION_TYPES.REFERENCES: return text
    default: return text
  }
}

function parseExperienceLines(lines) {
  const entries = []
  let current = null
  for (const line of lines) {
    const isBullet = /^[•\-*▪]/.test(line)
    if (!isBullet && (line.match(/\d{4}/) || line.includes('|') || line.includes('–'))) {
      if (current) entries.push(current)
      const dateMatch = line.match(/(\d{4}[\s\-–—/]*(?:\d{4}|present|current)?)/i)
      current = {
        title: line.replace(dateMatch?.[0] || '', '').split(/[|–—-]/)[0]?.trim() || line,
        company: line.split(/[|–—-]/)[1]?.trim() || '',
        dates: dateMatch?.[0]?.trim() || '',
        bullets: [],
      }
    } else if (current) {
      current.bullets.push(line.replace(/^[•\-*▪]\s*/, ''))
    } else {
      current = { title: line, company: '', dates: '', bullets: [] }
    }
  }
  if (current) entries.push(current)
  return entries.length ? entries : [{ title: '', company: '', dates: '', bullets: lines }]
}

function parseEducationLines(lines) {
  return lines.map((line) => {
    const dateMatch = line.match(/(\d{4}[\s\-–—/]*(?:\d{4})?)/i)
    return { degree: line.replace(dateMatch?.[0] || '', '').trim(), school: '', dates: dateMatch?.[0]?.trim() || '' }
  })
}

function parseSkillGrid(lines) {
  const skills = []
  for (const line of lines) {
    const pctMatch = line.match(/(.+?)\s+(\d{1,3})%?\s*$/)
    const barMatch = line.match(/(.+?)\s+[█▓░-]{3,}/)
    if (pctMatch) {
      skills.push({ name: pctMatch[1].trim(), level: parseInt(pctMatch[2], 10) })
    } else if (barMatch) {
      const bar = line.match(/[█▓]/g)
      const total = line.match(/[█▓░-]/g)
      skills.push({ name: barMatch[1].trim(), level: total?.length ? Math.round(((bar?.length || 0) / total.length) * 100) : null })
    } else {
      line.split(/[,;|•]/).forEach((s) => { const t = s.trim(); if (t) skills.push({ name: t, level: null }) })
    }
  }
  return skills
}

export const parseTextToStructured = parseTextToSections
