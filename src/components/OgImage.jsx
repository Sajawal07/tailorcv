import { Sparkles, FileText } from 'lucide-react'

/**
 * Open Graph image component (1200x630px)
 * Used for social sharing previews
 */
export default function OgImage() {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '60px 80px',
        fontFamily: 'Inter, sans-serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow effects */}
      <div style={{
        position: 'absolute', top: -100, left: -100,
        width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />
      <div style={{
        position: 'absolute', bottom: -80, right: 200,
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, transparent 70%)',
        borderRadius: '50%',
      }} />

      {/* Scattered sparkles */}
      {[...Array(6)].map((_, i) => (
        <Sparkles
          key={i}
          size={16 + i * 4}
          style={{
            position: 'absolute',
            top: `${15 + i * 12}%`,
            left: `${10 + i * 14}%`,
            color: i % 2 === 0 ? '#6366f1' : '#06b6d4',
            opacity: 0.4 + i * 0.08,
          }}
        />
      ))}

      {/* Left: Text content */}
      <div style={{ zIndex: 1, flex: 1 }}>
        <div style={{
          fontSize: 72,
          fontWeight: 800,
          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1.1,
          marginBottom: 20,
        }}>
          TailorCV
        </div>
        <div style={{
          fontSize: 32,
          color: '#94a3b8',
          fontWeight: 500,
          lineHeight: 1.4,
        }}>
          Beat the ATS. Land the Interview.
        </div>
        <div style={{
          marginTop: 30,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          padding: '12px 28px',
          borderRadius: 12,
          color: 'white',
          fontSize: 18,
          fontWeight: 600,
        }}>
          <Sparkles size={20} />
          AI-Powered Resume Tailoring
        </div>
      </div>

      {/* Right: Resume mockup */}
      <div style={{
        zIndex: 1,
        width: 320,
        height: 420,
        background: 'rgba(30,41,59,0.8)',
        borderRadius: 16,
        border: '1px solid rgba(148,163,184,0.2)',
        padding: 24,
        backdropFilter: 'blur(12px)',
        transform: 'rotate(3deg)',
        boxShadow: '0 20px 60px rgba(99,102,241,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <FileText size={20} color="#6366f1" />
          <span style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>Resume.pdf</span>
        </div>
        {[80, 100, 60, 90, 70, 85, 55].map((w, i) => (
          <div key={i} style={{
            height: 8,
            width: `${w}%`,
            background: i === 0 ? 'linear-gradient(90deg, #6366f1, #8b5cf6)' : '#334155',
            borderRadius: 4,
            marginBottom: 10,
            opacity: i === 0 ? 1 : 0.6,
          }} />
        ))}
        <div style={{
          marginTop: 20,
          padding: '8px 16px',
          background: 'rgba(16,185,129,0.2)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: 8,
          color: '#10b981',
          fontSize: 13,
          fontWeight: 600,
          textAlign: 'center',
        }}>
          92% ATS Match
        </div>
      </div>
    </div>
  )
}
