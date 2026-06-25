import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

export default function ClassicTemplate({ data }) {
  const h = data?.header || {}
  const contact = [h.contact?.email, h.contact?.phone, h.contact?.location].filter(Boolean).join(' · ')
  return (
    <div style={{ fontFamily: 'Times New Roman, Georgia, serif', color: '#000', padding: 40, background: '#fff', width: 794, minHeight: 1123 }}>
      <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.6em' }}>{h.name}</h1>
        {h.subtitle && <p style={{ fontStyle: 'italic', margin: '4px 0' }}>{h.subtitle}</p>}
        {contact && <p style={{ fontSize: '0.9em' }}>{contact}</p>}
      </div>
      <DynamicSectionsBody sections={data?.sections} styles={{ accentColor: '#000', sectionHeaderStyle: { bold: true, underline: true } }} />
    </div>
  )
}
