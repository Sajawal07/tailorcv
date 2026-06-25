import { Mail, Phone, MapPin } from 'lucide-react'
import { SECTION_TYPES } from '../../utils/resumeStructured'
import DynamicSectionsBody from './DynamicSectionsBody'

/** Renders resume preserving original PDF layout metadata */
export default function OriginalDesignRenderer({ document }) {
  if (!document) return null

  if (document.type === 'pdf-layout') return <PdfLayoutRenderer document={document} />
  if (document.type === 'docx-html') {
    return <div style={{ width: 794, minHeight: 1123, background: '#fff', padding: 20 }} dangerouslySetInnerHTML={{ __html: document.html }} />
  }
  return <StructuredRenderer document={document} />
}

function PdfLayoutRenderer({ document }) {
  const { pages, styles, headerLayout, content } = document
  const scale = 794 / (pages[0]?.width || 612)

  return (
    <div style={{ background: '#fff' }}>
      {pages.map((page, pi) => (
        <div key={pi} style={{ position: 'relative', width: 794, height: page.height * scale, background: '#fff', pageBreakAfter: 'always' }}>
          {page.blocks.map((block, bi) => (
            <span key={bi} style={{
              position: 'absolute',
              left: block.x * scale,
              top: block.y * scale,
              fontSize: block.fontSize * scale * 0.95,
              fontFamily: mapFont(block.fontName, styles?.fontFamily),
              color: block.color || styles?.primaryColor || '#1a1a1a',
              fontWeight: block.bold ? 700 : 400,
              fontStyle: block.italic ? 'italic' : 'normal',
              textDecoration: block.role === 'section-header' ? 'underline' : 'none',
              whiteSpace: 'pre',
            }}>
              {block.text}
            </span>
          ))}
          {/* Overlay skill progress bars if metadata says so */}
          {pi === 0 && content && renderSkillOverlay(content, page, scale)}
        </div>
      ))}
    </div>
  )
}

function renderSkillOverlay(doc, page, scale) {
  const skillsSec = doc.sections?.find((s) => s.id === 'skills' && s.type === SECTION_TYPES.SKILL_GRID)
  if (!skillsSec?.metadata?.hasProgressBars) return null
  const skills = skillsSec.content || []
  const skillBlocks = page.blocks.filter((b) => b.sectionId === 'skills' && b.role !== 'section-header')
  return skills.map((skill, i) => {
    const block = skillBlocks[i]
    if (!block || skill.level == null) return null
    return (
      <div key={i} style={{
        position: 'absolute',
        left: (block.x + block.width + 4) * scale,
        top: block.y * scale,
        width: 60 * scale,
        height: 6 * scale,
        background: '#e2e8f0',
        borderRadius: 3,
      }}>
        <div style={{ width: `${skill.level}%`, height: '100%', background: block.color || '#2563eb', borderRadius: 3 }} />
      </div>
    )
  })
}

function StructuredRenderer({ document }) {
  const { content, styles, headerLayout } = document
  const s = styles || {}
  const h = content?.header || {}
  const align = headerLayout?.alignment || 'center'

  return (
    <div style={{
      width: 794, minHeight: 1123, background: '#fff', padding: '36px 48px',
      fontFamily: s.fontFamily || 'Times New Roman, serif',
      color: s.primaryColor || '#1a1a1a',
      fontSize: s.bodyFontSize || 11,
      lineHeight: s.lineHeight || 1.5,
    }}>
      {/* Single contact block — no duplication */}
      <div style={{ textAlign: align, marginBottom: 24 }}>
        <h1 style={{
          margin: 0,
          fontSize: s.headingFontSize || 26,
          fontWeight: 700,
          fontFamily: s.fontFamily,
          color: s.primaryColor,
        }}>
          {h.name}
        </h1>
        {h.subtitle && (
          <p style={{ margin: '4px 0 12px', fontStyle: 'italic', fontSize: (s.bodyFontSize || 11) + 1, color: s.primaryColor }}>
            {h.subtitle}
          </p>
        )}
        <div style={{ display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: 16, flexWrap: 'wrap', fontSize: s.bodyFontSize || 11, color: s.primaryColor }}>
          {h.contact?.email && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={12} />{h.contact.email}</span>}
          {h.contact?.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone size={12} />{h.contact.phone}</span>}
          {h.contact?.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} />{h.contact.location}</span>}
        </div>
      </div>

      <DynamicSectionsBody sections={content?.sections} styles={s} />
    </div>
  )
}

function mapFont(blockFont, fallback) {
  const lower = (blockFont || '').toLowerCase()
  if (lower.includes('times') || lower.includes('garamond')) return 'Times New Roman, Garamond, serif'
  if (lower.includes('georgia')) return 'Georgia, serif'
  return fallback || 'Arial, sans-serif'
}
