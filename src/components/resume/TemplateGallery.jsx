import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { TEMPLATES } from '../../templates/templateRegistry'
import TemplatePreview from './TemplatePreview'

const defaultPreviewData = {
  header: {
    name: 'Muhammad Ali',
    subtitle: 'Senior Software Engineer',
    contact: { email: 'ali@example.com', phone: '+92 300 1234567', location: 'Lahore, Pakistan' },
  },
  sections: [
    { id: 'summary', title: 'Professional Summary', type: 'paragraph', content: 'Experienced software engineer with 5+ years building scalable web applications. Passionate about clean code and user-centric design.' },
    { id: 'experience', title: 'Work Experience', type: 'experience-list', content: [
      { title: 'Senior Developer', company: 'TechCorp', dates: '2021 – Present', bullets: ['Led team of 6 engineers', 'Reduced load time by 40%', 'Built REST APIs serving 1M+ users'] },
      { title: 'Frontend Developer', company: 'StartupXYZ', dates: '2019 – 2021', bullets: ['Developed React dashboards', 'Integrated payment gateways'] },
    ]},
    { id: 'skills', title: 'Skills', type: 'skill-grid', content: [
      { name: 'React.js', level: 90 }, { name: 'Node.js', level: 85 }, { name: 'Python', level: 75 }, { name: 'SQL', level: 80 },
    ], metadata: { hasProgressBars: true } },
    { id: 'education', title: 'Education', type: 'education-list', content: [
      { degree: 'BS Computer Science', school: 'LUMS', dates: '2015 – 2019' },
    ]},
    { id: 'languages', title: 'Languages', type: 'tag-list', content: ['English', 'Urdu', 'Punjabi'] },
  ],
}

export default function TemplateGallery({ structuredContent, selectedId, onSelect, onConfirm }) {
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {TEMPLATES.map((template) => (
          <motion.button
            key={template.id}
            whileHover={{ y: -2 }}
            onClick={() => onSelect(template.id)}
            className={`relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
              selectedId === template.id ? 'border-primary shadow-lg shadow-primary/20' : 'border-text-secondary/20 hover:border-primary/40'
            }`}
          >
            {/* Thumbnail preview */}
            <div style={{ height: 144, overflow: 'hidden', background: '#f8fafc', position: 'relative' }}>
              <div style={{
                transform: 'scale(0.20)',
                transformOrigin: 'top left',
                width: 794,
                height: 1123,
                pointerEvents: 'none',
                position: 'absolute',
                top: 0,
                left: 0,
              }}>
                <template.component data={structuredContent || defaultPreviewData} />
              </div>
              {selectedId === template.id && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <Check size={14} className="text-white" />
                </div>
              )}
            </div>
            <div className="p-3 bg-surface">
              <p className="font-semibold text-sm">{template.name}</p>
              <p className="text-text-secondary text-xs">{template.category}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {selectedId && (
        <div>
          <h3 className="text-sm font-medium text-text-secondary mb-3">Live Preview</h3>
          <TemplatePreview templateId={selectedId} structuredContent={structuredContent} scale={0.55} />
          <button
            onClick={() => onConfirm(selectedId)}
            className="mt-4 w-full btn-gradient text-white py-2.5 rounded-xl font-medium cursor-pointer"
          >
            Use This Template
          </button>
        </div>
      )}
    </div>
  )
}
