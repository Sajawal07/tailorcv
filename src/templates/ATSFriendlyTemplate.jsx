import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

export default function ATSFriendlyTemplate({ data }) {
  const h = data?.header || {}
  const contact = [h.contact?.email, h.contact?.phone, h.contact?.location, h.contact?.linkedin].filter(Boolean).join(' | ')
  return (
    <div style={{ fontFamily: 'Arial, Helvetica, sans-serif', color: '#000', padding: 36, background: '#fff', width: 794, minHeight: 1123, fontSize: 11 }}>
      <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{h.name}</h1>
      {h.subtitle && <p style={{ margin: '2px 0', fontStyle: 'italic' }}>{h.subtitle}</p>}
      {contact && <p style={{ margin: '4px 0 12px' }}>{contact}</p>}
      <DynamicSectionsBody sections={data?.sections} styles={{ accentColor: '#000', primaryColor: '#000', bodyFontSize: 11, sectionHeaderStyle: { bold: true, underline: false, fontSize: 12 } }} />
    </div>
  )
}
