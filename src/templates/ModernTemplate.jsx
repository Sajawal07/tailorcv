import { Mail, Phone, MapPin } from 'lucide-react'
import DynamicSectionsBody from '../components/resume/DynamicSectionsBody'

export default function ModernTemplate({ data }) {
  const h = data?.header || {}
  const accentColor = '#6366f1' // Indigo
  const bgBannerColor = '#f8fafc' // Light slate
  
  // Force skill progress bars for this template
  const sections = data?.sections?.map(s => {
    if (s.id.toLowerCase() === 'skills' || s.id.toLowerCase() === 'languages') {
      return { ...s, metadata: { ...s.metadata, hasProgressBars: true } }
    }
    return s
  }) || []

  return (
    <div style={{ fontFamily: '"Inter", "Segoe UI", Arial, sans-serif', color: '#1e293b', background: '#fff', width: 794, minHeight: 1123, position: 'relative' }}>
      
      {/* FULL WIDTH BANNER */}
      <div style={{ background: bgBannerColor, padding: '48px 48px 32px', display: 'flex', gap: 32, alignItems: 'center', borderBottom: `4px solid ${accentColor}` }}>
        {h.profileImage && (
          <div style={{ flexShrink: 0 }}>
            <img 
              src={h.profileImage} 
              alt="Profile" 
              style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: `3px solid #fff`, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
            />
          </div>
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: 32, color: '#0f172a', fontWeight: 800, letterSpacing: '-0.02em' }}>{h.name || 'Your Name'}</h1>
          {h.subtitle && <p style={{ margin: '8px 0 16px', fontSize: 16, color: accentColor, fontWeight: 500 }}>{h.subtitle}</p>}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 11, color: '#475569', fontWeight: 500 }}>
            {h.contact?.email && <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={14} color={accentColor} />{h.contact.email}</span>}
            {h.contact?.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={14} color={accentColor} />{h.contact.phone}</span>}
            {h.contact?.location && <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} color={accentColor} />{h.contact.location}</span>}
          </div>
        </div>
      </div>
      
      {/* MAIN BODY */}
      <div style={{ padding: '32px 48px' }}>
        <DynamicSectionsBody 
          sections={sections} 
          styles={{ 
            accentColor, 
            primaryColor: '#1e293b', 
            sectionHeaderStyle: { fontSize: 14, bold: true, underline: false } 
          }} 
          showIcons={true}
        />
      </div>
    </div>
  )
}
