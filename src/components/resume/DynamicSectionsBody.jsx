import { SECTION_TYPES } from '../../utils/resumeStructured'
import { Briefcase, GraduationCap, Wrench, Languages, Award, Target, Folder, FileText, CheckCircle2 } from 'lucide-react'

function getIconForSection(id) {
  if (!id) return <CheckCircle2 size={16} />
  const lower = id.toLowerCase()
  if (lower.includes('experience') || lower.includes('work')) return <Briefcase size={16} />
  if (lower.includes('education')) return <GraduationCap size={16} />
  if (lower.includes('skill')) return <Wrench size={16} />
  if (lower.includes('language')) return <Languages size={16} />
  if (lower.includes('award') || lower.includes('certificate')) return <Award size={16} />
  if (lower.includes('project')) return <Folder size={16} />
  if (lower.includes('summary') || lower.includes('objective')) return <Target size={16} />
  return <FileText size={16} />
}

/** Renders dynamic sections array — used by templates and structured original view */
export default function DynamicSectionsBody({ sections, styles = {}, showIcons = false }) {
  if (!sections?.length) return null
  const s = styles

  return (
    <div>
      {sections.map((sec) => (
        <div key={sec.id} style={{ marginBottom: 16 }}>
          <h2 style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: s.sectionHeaderStyle?.fontSize || 13,
            fontWeight: s.sectionHeaderStyle?.bold !== false ? 700 : 600,
            textTransform: 'uppercase',
            textDecoration: s.sectionHeaderStyle?.underline ? 'underline' : 'none',
            color: s.accentColor || s.primaryColor || '#1a1a1a',
            marginBottom: 10,
            letterSpacing: '0.04em',
          }}>
            {showIcons && getIconForSection(sec.id)}
            {sec.title}
          </h2>
          <SectionContent sec={sec} styles={s} />
        </div>
      ))}
    </div>
  )
}

function SectionContent({ sec, styles }) {
  switch (sec.type) {
    case SECTION_TYPES.EXPERIENCE_LIST:
      return (sec.content || []).map((exp, i) => (
        <div key={i} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>{exp.title}{exp.company ? ` — ${exp.company}` : ''}</span>
            {exp.dates && <span style={{ fontWeight: 400 }}>{exp.dates}</span>}
          </div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{exp.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
        </div>
      ))
    case SECTION_TYPES.EDUCATION_LIST:
      return (sec.content || []).map((e, i) => (
        <div key={i} style={{ marginBottom: 4 }}><strong>{e.degree}</strong>{e.school ? ` — ${e.school}` : ''} {e.dates && <span style={{ float: 'right' }}>{e.dates}</span>}</div>
      ))
    case SECTION_TYPES.SKILL_GRID:
      return <SkillGrid content={sec.content} metadata={sec.metadata} />
    case SECTION_TYPES.TAG_LIST: {
      const contentArr = sec.content || []
      const tags = Array.isArray(contentArr) 
        ? contentArr.flatMap(t => typeof t === 'string' ? t.split(',').map(s => s.trim()).filter(Boolean) : t) 
        : typeof contentArr === 'string' ? contentArr.split(',').map(s => s.trim()).filter(Boolean) : []
      return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{tags.map((t, i) => (
        <span key={i} style={{ padding: '2px 10px', border: '1px solid #ccc', borderRadius: 12, fontSize: '0.9em' }}>{t}</span>
      ))}</div>
    }
    case SECTION_TYPES.LIST:
      return <ul style={{ margin: 0, paddingLeft: 18 }}>{(sec.content || []).map((item, i) => <li key={i}>{item}</li>)}</ul>
    case SECTION_TYPES.REFERENCES:
      return <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{typeof sec.content === 'string' ? sec.content : JSON.stringify(sec.content)}</p>
    default:
      return <p style={{ margin: 0, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{typeof sec.content === 'string' ? sec.content : ''}</p>
  }
}

function SkillGrid({ content, metadata }) {
  const skills = content || []
  const twoCol = metadata?.layout === 'two-column'
  const hasBars = metadata?.hasProgressBars !== false // Default to true if level exists

  return (
    <div style={{ display: 'grid', gridTemplateColumns: twoCol ? '1fr 1fr' : '1fr', gap: '8px 24px' }}>
      {skills.map((skill, i) => {
        const name = typeof skill === 'string' ? skill : skill.name
        const level = typeof skill === 'object' ? skill.level : null
        return (
          <div key={i}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9em', marginBottom: 2 }}>
              <span>{name}</span>
              {level != null && <span>{level}%</span>}
            </div>
            {hasBars && level != null && (
              <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3 }}>
                <div style={{ width: `${level}%`, height: '100%', background: '#2563eb', borderRadius: 3 }} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
