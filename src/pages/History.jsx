import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Trash2, X, FileText, Download } from 'lucide-react'
import Sidebar, { MobileNav } from '../components/layout/Sidebar'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import TemplatePreview from '../components/resume/TemplatePreview'
import { mergeTailoredIntoFormat } from '../services/formatPreserver'
import { useResume } from '../hooks/useResume'
import { formatDate } from '../utils/helpers'
import { downloadResumePDF } from '../services/pdfService'

export default function History() {
  const { resumes, loading, fetchResumes, deleteResume } = useResume()
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [pdfLoading, setPdfLoading] = useState(false)

  useEffect(() => { fetchResumes() }, [fetchResumes])

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this tailored resume?')) return
    setDeleting(id)
    try {
      await deleteResume(id)
      if (selected?.id === id) setSelected(null)
      toast.success('Resume deleted')
    } catch {
      toast.error('Failed to delete resume')
    } finally {
      setDeleting(null)
    }
  }

  const handleDownload = async (resume) => {
    setPdfLoading(true)
    try {
      const content = resume.sections || resume.structured_content
      const originalDoc = content && resume.original_format_data
        ? mergeTailoredIntoFormat(resume.original_format_data, content)
        : null
      await downloadResumePDF({
        templateId: resume.template_id || 'original',
        structuredContent: content,
        originalDocument: originalDoc,
      }, `resume-${resume.job_title || 'tailored'}.pdf`)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('Failed to generate PDF')
    } finally {
      setPdfLoading(false)
    }
  }

  const getOriginalDoc = (resume) => {
    const content = resume.sections || resume.structured_content
    if (!content || !resume.original_format_data) return null
    return mergeTailoredIntoFormat(resume.original_format_data, content)
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="p-4 lg:p-8 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-bold mb-6">Resume History</h1>

            {loading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
            ) : resumes.length === 0 ? (
              <Card className="text-center py-16">
                <FileText className="mx-auto text-text-secondary mb-3" size={40} />
                <p className="text-text-secondary">No tailored resumes yet</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {resumes.map((resume) => (
                  <Card key={resume.id} hover className="cursor-pointer" onClick={() => setSelected(resume)}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{resume.job_title || 'Untitled Position'}</p>
                        <p className="text-text-secondary text-sm">{resume.company_name || 'Unknown Company'}</p>
                        <p className="text-text-secondary text-xs mt-1">
                          {formatDate(resume.created_at)} · Template: {resume.template_id || 'original'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="primary">{resume.match_score}% match</Badge>
                        <button onClick={(e) => handleDelete(resume.id, e)} disabled={deleting === resume.id}
                          className="text-text-secondary hover:text-error transition-colors p-1 cursor-pointer">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <MobileNav />

      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative glass rounded-2xl p-6 w-full max-w-3xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{selected.job_title}</h2>
                  <p className="text-text-secondary text-sm">{selected.company_name}</p>
                </div>
                <button onClick={() => setSelected(null)} className="text-text-secondary hover:text-text-primary cursor-pointer">
                  <X size={20} />
                </button>
              </div>
              <Badge variant="primary" className="mb-4">{selected.match_score}% ATS Match</Badge>

              {selected.sections || selected.structured_content ? (
                <TemplatePreview
                  templateId={selected.template_id || 'original'}
                  structuredContent={selected.sections || selected.structured_content}
                  originalDocument={getOriginalDoc(selected)}
                  scale={0.5}
                />
              ) : (
                <pre className="resume-text text-sm whitespace-pre-wrap bg-background/50 p-4 rounded-xl">{selected.tailored_resume}</pre>
              )}

              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => handleDownload(selected)} loading={pdfLoading}>
                  <Download size={16} /> Download PDF
                </Button>
                <Button variant="danger" size="sm" onClick={(e) => handleDelete(selected.id, e)}>
                  <Trash2 size={16} /> Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
