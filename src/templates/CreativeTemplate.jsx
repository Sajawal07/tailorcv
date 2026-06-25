import { Mail, Phone, MapPin } from 'lucide-react'
import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

export default function CreativeTemplate({ data }) {
  const h = data?.header || {}
  
  // Separate sections for sidebar vs main column
  const sidebarSectionIds = ['skills', 'languages', 'certificates', 'interests']
  const sidebarSections = data?.sections?.filter((s) => sidebarSectionIds.includes(s.id.toLowerCase())) || []
  const mainSections = data?.sections?.filter((s) => !sidebarSectionIds.includes(s.id.toLowerCase())) || []

  // Force skill progress bars in sidebar
  sidebarSections.forEach(s => {
    if (s.id.toLowerCase() === 'skills' || s.id.toLowerCase() === 'languages') {
      s.metadata = { ...s.metadata, layout: 'one-column', hasProgressBars: true }
    }
  })

  const primaryColor = '#1e293b' // Dark slate for sidebar
  const accentColor = '#3b82f6' // Blue accent

  return (
    <div style={{ fontFamily: '"Inter", "Segoe UI", Arial, sans-serif', display: 'flex', width: 794, minHeight: 1123, background: '#fff', fontSize: 11 }}>
      {/* SIDEBAR */}
      <div style={{ width: 260, background: primaryColor, color: '#f8fafc', padding: '40px 32px' }}>
        
        {/* Profile Image (placeholder circle if none provided, but we don't render circle if no image to keep it clean) */}
        {h.profileImage && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <img 
              src={h.profileImage} 
              alt="Profile" 
              style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${accentColor}` }} 
            />
          </div>
        )}

        <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, lineHeight: 1.2, color: '#fff' }}>{h.name}</h1>
        {h.subtitle && <p style={{ margin: '0 0 24px', fontSize: 13, color: accentColor, fontWeight: 500 }}>{h.subtitle}</p>}
        
        <div style={{ fontSize: 10, lineHeight: 1.8, opacity: 0.9, marginBottom: 32 }}>
          {h.contact?.email && <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}><Mail size={12} color={accentColor} /><span>{h.contact.email}</span></div>}
          {h.contact?.phone && <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}><Phone size={12} color={accentColor} /><span>{h.contact.phone}</span></div>}
          {h.contact?.location && <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={12} color={accentColor} /><span>{h.contact.location}</span></div>}
        </div>

        <DynamicSectionsBody 
          sections={sidebarSections} 
          styles={{ 
            accentColor: '#fff', 
            primaryColor: '#f8fafc',
            sectionHeaderStyle: { fontSize: 12, bold: true, underline: false }
          }} 
          showIcons={false}
        />
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, padding: '40px 48px', color: '#334155' }}>
        <DynamicSectionsBody 
          sections={mainSections} 
          styles={{ 
            accentColor, 
            primaryColor: '#334155',
            sectionHeaderStyle: { fontSize: 14, bold: true }
          }} 
          showIcons={true}
        />
      </div>
    </div>
  )
}
