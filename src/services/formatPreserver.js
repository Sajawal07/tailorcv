import { sectionsToText, SECTION_TYPES } from '../utils/resumeStructured'
import { sectionContentToText } from '../utils/resumeStructured'

export function mergeTailoredIntoFormat(formatData, tailoredDoc) {
  if (!formatData || !tailoredDoc) {
    return { type: 'text', content: tailoredDoc }
  }
  if (formatData.sourceType === 'pdf' && formatData.preserveable) {
    return mergeIntoPdfLayout(formatData, tailoredDoc)
  }
  if (formatData.sourceType === 'docx' && formatData.preserveable && formatData.htmlTemplate) {
    return { type: 'docx-html', html: formatData.htmlTemplate, styles: formatData.styles, content: tailoredDoc, headerLayout: formatData.headerLayout }
  }
  return { type: 'structured', styles: formatData.styles || {}, headerLayout: formatData.headerLayout || {}, content: tailoredDoc }
}

function mergeIntoPdfLayout(formatData, doc) {
  const sectionTextMap = buildSectionTextMap(doc)
  const headerTextMap = buildHeaderTextMap(doc.header)

  const pages = formatData.pages.map((page) => ({
    ...page,
    blocks: page.blocks.map((block) => {
      // Never duplicate contact — only render contact-role blocks once
      if (block.role?.startsWith('contact-')) {
        const key = block.role
        if (headerTextMap[key] !== undefined) {
          const text = headerTextMap[key]
          headerTextMap[key] = '' // consume — prevent duplication
          return { ...block, text: text || block.text }
        }
        return { ...block, text: '', hidden: true }
      }

      if (block.role === 'name') return { ...block, text: doc.header?.name || block.text }
      if (block.role === 'subtitle') return { ...block, text: doc.header?.subtitle || block.text }
      if (block.role === 'section-header') return block // keep header styling unchanged

      const sid = block.sectionId
      if (!sid || sid === 'header' || !sectionTextMap[sid]) return block

      const words = sectionTextMap[sid].split(/\s+/)
      if (!words.length) return { ...block, hidden: true }
      const blockWordCount = Math.max(block.text.split(/\s+/).length, 1)
      const replacement = words.splice(0, blockWordCount).join(' ')
      sectionTextMap[sid] = words.join(' ')
      return { ...block, text: replacement }
    }).filter((b) => !b.hidden),
  }))

  return {
    type: 'pdf-layout',
    pages,
    styles: formatData.styles,
    headerLayout: formatData.headerLayout,
    content: doc,
  }
}

function buildHeaderTextMap(header) {
  const c = header?.contact || {}
  return {
    'contact-email': c.email || '',
    'contact-phone': c.phone || '',
    'contact-other': c.location || '',
    name: header?.name || '',
    subtitle: header?.subtitle || '',
  }
}

function buildSectionTextMap(doc) {
  const map = {}
  for (const sec of doc.sections || []) {
    map[sec.id] = sectionContentToText(sec)
  }
  return map
}

export function canPreserveDesign(formatData) {
  if (!formatData) return false
  if (formatData.sourceType === 'docx') return formatData.preserveable && !!formatData.htmlTemplate
  if (formatData.sourceType === 'text') return formatData.preserveable
  return formatData.preserveable === true && formatData.pages?.length > 0
}

export { sectionsToText as structuredToText }
