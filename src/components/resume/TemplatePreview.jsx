import { getTemplateComponent } from '../../templates/templateRegistry'
import OriginalDesignRenderer from './OriginalDesignRenderer'

/**
 * Renders resume preview — either original design or a selected template.
 */
export default function TemplatePreview({ templateId, structuredContent, originalDocument, scale = 1 }) {
  const Template = templateId && templateId !== 'original' ? getTemplateComponent(templateId) : null

  return (
    <div
      className="resume-preview-container overflow-auto rounded-xl border border-text-secondary/20 bg-white"
      style={{ maxHeight: scale < 1 ? 200 : 700 }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: scale < 1 ? 794 * scale : 794 }}>
        {templateId === 'original' && originalDocument ? (
          <OriginalDesignRenderer document={originalDocument} />
        ) : Template ? (
          <Template data={structuredContent} />
        ) : (
          <OriginalDesignRenderer document={originalDocument} />
        )}
      </div>
    </div>
  )
}
