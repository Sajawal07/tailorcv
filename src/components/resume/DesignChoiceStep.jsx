import { motion } from 'framer-motion'
import { Palette, Layout, AlertCircle } from 'lucide-react'
import Card from '../ui/Card'
import TemplatePreview from './TemplatePreview'

export default function DesignChoiceStep({
  canPreserveOriginal,
  structuredContent,
  originalDocument,
  selectedChoice,
  onSelectChoice,
  showFallbackMessage,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold mb-1">How should your resume look?</h2>
        <p className="text-text-secondary text-sm">AI tailored your content. Choose how to present it.</p>
      </div>

      {showFallbackMessage && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/10 border border-accent/30">
          <AlertCircle className="text-accent flex-shrink-0 mt-0.5" size={18} />
          <p className="text-sm text-text-secondary">
            We couldn't fully preserve your original design — please choose a template below.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {/* Keep Original Design */}
        <motion.div whileHover={{ y: -2 }}>
          <Card
            hover
            className={`cursor-pointer h-full ${selectedChoice === 'original' ? 'ring-2 ring-primary' : ''}`}
            onClick={() => canPreserveOriginal && onSelectChoice('original')}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Layout className="text-primary" size={20} />
              </div>
              <div>
                <h3 className="font-semibold">Keep My Original Design</h3>
                <p className="text-text-secondary text-xs">Same fonts, colors & layout</p>
              </div>
            </div>
            {canPreserveOriginal ? (
              <TemplatePreview
                templateId="original"
                structuredContent={structuredContent}
                originalDocument={originalDocument}
                scale={0.28}
              />
            ) : (
              <p className="text-text-secondary text-sm italic">Original design not available for this file</p>
            )}
          </Card>
        </motion.div>

        {/* Browse Templates */}
        <motion.div whileHover={{ y: -2 }}>
          <Card
            hover
            className={`cursor-pointer h-full ${selectedChoice === 'templates' ? 'ring-2 ring-secondary' : ''}`}
            onClick={() => onSelectChoice('templates')}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center">
                <Palette className="text-secondary" size={20} />
              </div>
              <div>
                <h3 className="font-semibold">Browse Templates</h3>
                <p className="text-text-secondary text-xs">6 professional designs</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['#6366f1', '#111', '#8b5cf6'].map((color, i) => (
                <div key={i} className="h-16 rounded-lg border border-text-secondary/20" style={{ background: `linear-gradient(135deg, ${color}22, #fff)` }} />
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
