/**
 * Dynamic resume sections — the single source of truth for content (no formatting).
 */

export const SECTION_TYPES = {
  HEADER: 'header',
  PARAGRAPH: 'paragraph',
  EXPERIENCE_LIST: 'experience-list',
  EDUCATION_LIST: 'education-list',
  SKILL_GRID: 'skill-grid',
  TAG_LIST: 'tag-list',
  LIST: 'list',
  REFERENCES: 'references',
}

export const SECTION_TITLE_MAP = [
  { pattern: /^(professional\s+)?summary$/i, id: 'summary', type: SECTION_TYPES.PARAGRAPH },
  { pattern: /^(professional\s+)?experience$/i, id: 'experience', type: SECTION_TYPES.EXPERIENCE_LIST },
  { pattern: /^work\s+(experience|history)$/i, id: 'experience', type: SECTION_TYPES.EXPERIENCE_LIST },
  { pattern: /^employment$/i, id: 'experience', type: SECTION_TYPES.EXPERIENCE_LIST },
  { pattern: /^education$/i, id: 'education', type: SECTION_TYPES.EDUCATION_LIST },
  { pattern: /^academic(\s+background)?$/i, id: 'education', type: SECTION_TYPES.EDUCATION_LIST },
  { pattern: /^(technical\s+)?skills$/i, id: 'skills', type: SECTION_TYPES.SKILL_GRID },
  { pattern: /^core\s+competencies$/i, id: 'skills', type: SECTION_TYPES.SKILL_GRID },
  { pattern: /^languages?$/i, id: 'languages', type: SECTION_TYPES.TAG_LIST },
  { pattern: /^certificates?$/i, id: 'certificates', type: SECTION_TYPES.LIST },
  { pattern: /^certifications?$/i, id: 'certificates', type: SECTION_TYPES.LIST },
  { pattern: /^licenses?$/i, id: 'certificates', type: SECTION_TYPES.LIST },
  { pattern: /^references?$/i, id: 'references', type: SECTION_TYPES.REFERENCES },
  { pattern: /^projects?$/i, id: 'projects', type: SECTION_TYPES.LIST },
  { pattern: /^awards?$/i, id: 'awards', type: SECTION_TYPES.LIST },
  { pattern: /^honors?$/i, id: 'awards', type: SECTION_TYPES.LIST },
  { pattern: /^achievements?$/i, id: 'awards', type: SECTION_TYPES.LIST },
  { pattern: /^volunteer(\s+experience)?$/i, id: 'volunteer', type: SECTION_TYPES.EXPERIENCE_LIST },
  { pattern: /^publications?$/i, id: 'publications', type: SECTION_TYPES.LIST },
  { pattern: /^(profile|objective|about(\s+me)?)$/i, id: 'summary', type: SECTION_TYPES.PARAGRAPH },
]

export function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
}

export function matchSectionTitle(line) {
  const cleaned = line.trim().replace(/[:\-–—]+$/g, '').trim()
  for (const entry of SECTION_TITLE_MAP) {
    if (entry.pattern.test(cleaned)) {
      return { id: entry.id, title: cleaned, type: entry.type }
    }
  }
  // Unknown ALL-CAPS multi-word headers only — not skill lines like "SEO  85%"
  if (
    cleaned.length < 50 &&
    cleaned === cleaned.toUpperCase() &&
    !/\d|%/.test(cleaned) &&
    (cleaned.includes(' ') || cleaned.length >= 10)
  ) {
    return { id: slugify(cleaned), title: cleaned, type: SECTION_TYPES.PARAGRAPH }
  }
  return null
}

export function createResumeDocument() {
  return { header: { name: '', subtitle: '', contact: { email: '', phone: '', location: '', linkedin: '' } }, sections: [] }
}

export function createSection({ id, title, type, content, metadata = {} }) {
  return { id, title, type, content, metadata }
}

export function sectionsToText(doc) {
  if (!doc) return ''
  const parts = []
  const h = doc.header || {}
  if (h.name) parts.push(h.name)
  if (h.subtitle) parts.push(h.subtitle)
  const contact = [h.contact?.email, h.contact?.phone, h.contact?.location, h.contact?.linkedin].filter(Boolean)
  if (contact.length) parts.push(contact.join(' | '))
  for (const sec of doc.sections || []) {
    parts.push(`\n${sec.title?.toUpperCase() || sec.id?.toUpperCase()}`)
    parts.push(sectionContentToText(sec))
  }
  return parts.join('\n')
}

export function sectionContentToText(sec) {
  const c = sec.content
  if (!c) return ''
  switch (sec.type) {
    case SECTION_TYPES.EXPERIENCE_LIST:
      return (c || []).map((exp) => {
        const header = `${exp.title || ''}${exp.company ? ' | ' + exp.company : ''}${exp.dates ? ' | ' + exp.dates : ''}`
        return header + '\n' + (exp.bullets || []).map((b) => '• ' + b).join('\n')
      }).join('\n\n')
    case SECTION_TYPES.EDUCATION_LIST:
      return (c || []).map((e) => `${e.degree || ''}${e.school ? ' | ' + e.school : ''}${e.dates ? ' | ' + e.dates : ''}`).join('\n')
    case SECTION_TYPES.SKILL_GRID:
      return (c || []).map((s) => typeof s === 'string' ? s : `${s.name}${s.level != null ? ` (${s.level}%)` : ''}`).join(', ')
    case SECTION_TYPES.TAG_LIST:
    case SECTION_TYPES.LIST:
      return Array.isArray(c) ? c.join(', ') : String(c)
    case SECTION_TYPES.REFERENCES:
      return typeof c === 'string' ? c : (c || []).map((r) => `${r.name || ''} ${r.title || ''} ${r.contact || ''}`).join('\n')
    default:
      return typeof c === 'string' ? c : JSON.stringify(c)
  }
}

export function mergeSectionsDocument(original, tailoredSections) {
  if (!original) return { header: {}, sections: tailoredSections || [] }
  const tailoredMap = new Map((tailoredSections || []).map((s) => [s.id, s]))
  const mergedSections = (original.sections || []).map((orig) => {
    const tailored = tailoredMap.get(orig.id)
    if (tailored) {
      tailoredMap.delete(orig.id)
      return { ...orig, content: tailored.content ?? orig.content, metadata: orig.metadata }
    }
    return orig
  })
  for (const [, sec] of tailoredMap) mergedSections.push(sec)
  return { header: { ...original.header }, sections: mergedSections }
}

export const structuredToText = sectionsToText
