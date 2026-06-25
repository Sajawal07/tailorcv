import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

export default function ExecutiveTemplate({ data }) {
  const h = data?.header || {}
  const contact = [h.contact?.email, h.contact?.phone, h.contact?.location].filter(Boolean).join(' · ')
  return (
    <div style={{ fontFamily: 'Georgia, Times New Roman, serif', color: '#1a1a2e', padding: 40, background: '#fff', width: 794, minHeight: 1123 }}>
      <div style={{ background: '#1a1a2e', color: '#fff', margin: '-40px -40px 24px', padding: '32px 40px' }}>
        <h1 style={{ margin: 0, fontSize: '1.7em' }}>{h.name}</h1>
        {h.subtitle && <p style={{ margin: '4px 0', fontStyle: 'italic', opacity: 0.85 }}>{h.subtitle}</p>}
        {contact && <p style={{ margin: '8px 0 0', fontSize: '0.85em', opacity: 0.8 }}>{contact}</p>}
      </div>
      <DynamicSectionsBody sections={data?.sections} styles={{ accentColor: '#1a1a2e', sectionHeaderStyle: { bold: true, underline: true } }} />
    </div>
  )
}
