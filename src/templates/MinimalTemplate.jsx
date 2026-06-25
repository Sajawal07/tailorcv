import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

function ContactLine({ h }) {
  const parts = [h.contact?.email, h.contact?.phone, h.contact?.location].filter(Boolean)
  if (!parts.length) return null
  return <p style={{ fontSize: '0.85em', margin: '4px 0 12px', color: '#888' }}>{parts.join(' · ')}</p>
}

export default function MinimalTemplate({ data }) {
  const h = data?.header || {}
  return (
    <div style={{ fontFamily: 'Helvetica, Arial, sans-serif', color: '#111', padding: 48, background: '#fff', width: 794, minHeight: 1123 }}>
      <h1 style={{ margin: 0, fontSize: '1.5em', fontWeight: 300, letterSpacing: '0.05em' }}>{h.name}</h1>
      {h.subtitle && <p style={{ fontStyle: 'italic', color: '#666', margin: '4px 0' }}>{h.subtitle}</p>}
      <ContactLine h={h} />
      <hr style={{ border: 'none', borderTop: '1px solid #ddd', margin: '16px 0' }} />
      <DynamicSectionsBody sections={data?.sections} styles={{ accentColor: '#111', sectionHeaderStyle: { bold: true, underline: false, fontSize: 10 } }} />
    </div>
  )
}
