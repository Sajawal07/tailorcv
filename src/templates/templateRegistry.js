import ModernTemplate from './ModernTemplate'
import MinimalTemplate from './MinimalTemplate'
import ClassicTemplate from './ClassicTemplate'
import CreativeTemplate from './CreativeTemplate'
import ExecutiveTemplate from './ExecutiveTemplate'
import ATSFriendlyTemplate from './ATSFriendlyTemplate'

export const TEMPLATES = [
  { id: 'modern', name: 'Modern', category: 'Modern', description: 'Clean indigo accents, professional layout', component: ModernTemplate, colors: ['#6366f1', '#f8fafc'] },
  { id: 'minimal', name: 'Minimal', category: 'Minimal', description: 'Ultra-clean, whitespace-focused design', component: MinimalTemplate, colors: ['#111', '#fff'] },
  { id: 'classic', name: 'Classic', category: 'Classic', description: 'Traditional serif, centered header', component: ClassicTemplate, colors: ['#000', '#fff'] },
  { id: 'creative', name: 'Creative', category: 'Creative', description: 'Two-column with purple sidebar', component: CreativeTemplate, colors: ['#8b5cf6', '#6366f1'] },
  { id: 'executive', name: 'Executive', category: 'Executive', description: 'Bold dark header, leadership focus', component: ExecutiveTemplate, colors: ['#1a1a2e', '#fff'] },
  { id: 'ats-friendly', name: 'ATS Friendly', category: 'ATS-Friendly', description: 'Plain text layout, maximum ATS compatibility', component: ATSFriendlyTemplate, colors: ['#000', '#fff'] },
]

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]
}

export function getTemplateComponent(id) {
  return getTemplateById(id).component
}
