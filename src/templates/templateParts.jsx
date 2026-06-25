/** Shared section renderers for all templates */
export function ContactLine({ data, style = {} }) {
  const parts = [data.email, data.phone, data.location, data.linkedin].filter(Boolean)
  if (!parts.length) return null
  return <p style={{ fontSize: '0.85em', margin: '4px 0 12px', color: style.muted || '#64748b' }}>{parts.join(' · ')}</p>
}

export function SectionTitle({ children, style = {} }) {
  return (
    <h2 style={{
      fontSize: style.fontSize || '0.75em',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      borderBottom: `2px solid ${style.accent || '#6366f1'}`,
      paddingBottom: 4,
      margin: '16px 0 8px',
      color: style.accent || '#6366f1',
    }}>
      {children}
    </h2>
  )
}

export function ExperienceList({ experience, bulletColor = '#334155' }) {
  if (!experience?.length) return null
  return experience.map((exp, i) => (
    <div key={i} style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
        <span>{exp.title}{exp.company ? ` — ${exp.company}` : ''}</span>
        {exp.dates && <span style={{ fontWeight: 400, fontSize: '0.9em' }}>{exp.dates}</span>}
      </div>
      <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
        {exp.bullets?.map((b, j) => (
          <li key={j} style={{ marginBottom: 2, color: bulletColor }}>{b}</li>
        ))}
      </ul>
    </div>
  ))
}

export function EducationList({ education }) {
  if (!education?.length) return null
  return education.map((edu, i) => (
    <div key={i} style={{ marginBottom: 6 }}>
      <strong>{edu.degree}</strong>
      {edu.school && ` — ${edu.school}`}
      {edu.dates && <span style={{ float: 'right' }}>{edu.dates}</span>}
    </div>
  ))
}

export function SkillsList({ skills }) {
  if (!skills?.length) return null
  return <p style={{ margin: 0 }}>{skills.join(' · ')}</p>
}
