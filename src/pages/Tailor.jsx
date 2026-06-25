import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Wand2, Upload, FileText, Download, Copy, Save, Loader2, ArrowLeft, ArrowRight, Image as ImageIcon } from 'lucide-react'
import Sidebar, { MobileNav } from '../components/layout/Sidebar'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import MatchScore from '../components/resume/MatchScore'
import KeywordBadge from '../components/resume/KeywordBadge'
import DesignChoiceStep from '../components/resume/DesignChoiceStep'
import TemplateGallery from '../components/resume/TemplateGallery'
import TemplatePreview from '../components/resume/TemplatePreview'
import useStore from '../store/useStore'
import { useResume } from '../hooks/useResume'
import { parseResumeFile, parseResumeText } from '../services/resumeParser'
import { mergeTailoredIntoFormat, canPreserveDesign } from '../services/formatPreserver'
import { sectionsToText, mergeSectionsDocument } from '../utils/resumeStructured'
import { parseTextToSections } from '../utils/sectionParser'
import { downloadResumePDF, copyResumeText } from '../services/pdfService'

export default function Tailor() {
  const {
    resumeText, jobDescription, jobTitle, companyName, profileImage, tailorResult, isTailoring,
    structuredContent, formatData, preserveable, originalDocument,
    selectedTemplateId, designStep,
    setResumeText, setJobDescription, setJobTitle, setCompanyName, setProfileImage,
    setTailorResult, setIsTailoring, setStructuredContent, setFormatData,
    setPreserveable, setOriginalDocument, setSelectedTemplateId, setDesignStep,
    showUpgradeModal, setShowUpgradeModal,
  } = useStore()

  const { tailor, saveResume } = useResume()
  const [activeTab, setActiveTab] = useState('paste')
  const [saving, setSaving] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [designChoice, setDesignChoice] = useState('original')
  const [galleryTemplateId, setGalleryTemplateId] = useState('modern')
  const [tailoredContent, setTailoredContent] = useState(null)

  // Sync structured content when user pastes text
  useEffect(() => {
    if (activeTab === 'paste' && resumeText.trim()) {
      const parsed = parseResumeText(resumeText)
      setStructuredContent(parsed.structured)
      setFormatData(parsed.formatData)
      setPreserveable(parsed.preserveable)
    }
  }, [resumeText, activeTab, setStructuredContent, setFormatData, setPreserveable])

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!['pdf', 'docx'].includes(ext)) {
      return toast.error('Please upload a PDF or DOCX file')
    }

    setUploadLoading(true)
    try {
      const parsed = await parseResumeFile(file)
      setResumeText(parsed.text)
      setStructuredContent(parsed.structured)
      setFormatData(parsed.formatData)
      setPreserveable(parsed.preserveable)
      setActiveTab('paste')
      toast.success(`${ext.toUpperCase()} parsed — design metadata captured!`)
    } catch {
      toast.error('Could not read file, please paste your resume as text')
    } finally {
      setUploadLoading(false)
    }
  }

  const handleTailor = async () => {
    if (!resumeText.trim()) return toast.error('Please enter your resume')
    if (!jobDescription.trim()) return toast.error('Please enter the job description')

    const inputDoc = structuredContent || parseTextToSections(resumeText)

    setIsTailoring(true)
    try {
      const result = await tailor(inputDoc, jobDescription)
      const withMetadata = mergeSectionsDocument(inputDoc, result.sectionList || [])
      const finalDoc = {
        header: { ...(result.header || inputDoc.header), profileImage },
        sections: withMetadata.sections,
      }

      setTailorResult(result)
      setTailoredContent(finalDoc)

      const doc = mergeTailoredIntoFormat(formatData, finalDoc)
      setOriginalDocument(doc)

      const canPreserve = canPreserveDesign(formatData)
      setDesignChoice(canPreserve ? 'original' : 'templates')
      setSelectedTemplateId(canPreserve ? 'original' : 'modern')

      setDesignStep('analyzing')
      setTimeout(() => {
        setDesignStep('design')
        if (result.had_missing_sections) {
          toast('Some sections were restored from your original — AI tried to omit them', { icon: '⚠️' })
        } else if (!canPreserve) {
          toast('We couldn\'t fully preserve your original design — please choose a template below', { icon: 'ℹ️' })
        } else {
          toast.success('Resume tailored successfully!')
        }
      }, 3000)
    } catch (err) {
      if (err.message === 'LIMIT_REACHED') return
      if (err.message === 'GROQ_API_ERROR') toast.error('AI is busy, please try again in a moment')
      else if (err.message === 'API_NOT_FOUND') toast.error('API server not running. Restart with: npm run dev')
      else toast.error('Something went wrong. Please try again.')
    } finally {
      setIsTailoring(false)
    }
  }

  const handleConfirmDesign = (templateId) => {
    setSelectedTemplateId(templateId)
    setDesignStep('preview')
  }

  const handleDownloadPDF = async () => {
    setPdfLoading(true)
    try {
      const filename = `tailored-resume-${jobTitle || 'resume'}.pdf`.replace(/\s+/g, '-').toLowerCase()
      await downloadResumePDF({
        templateId: selectedTemplateId,
        structuredContent: tailoredContent,
        originalDocument: selectedTemplateId === 'original' ? originalDocument : null,
      }, filename)
      toast.success('PDF downloaded!')
    } catch {
      toast.error('Failed to generate PDF')
    } finally {
      setPdfLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await copyResumeText(sectionsToText(tailoredContent))
      toast.success('Copied to clipboard!')
    } catch {
      toast.error('Failed to copy text')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveResume({
        original_resume: resumeText,
        tailored_resume: sectionsToText(tailoredContent),
        job_description: jobDescription,
        match_score: tailorResult?.match_score,
        job_title: jobTitle,
        company_name: companyName,
        template_id: selectedTemplateId,
        original_format_data: formatData,
        sections: tailoredContent,
      })
      toast.success('Saved to dashboard!')
    } catch {
      toast.error('Failed to save resume')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="p-4 lg:p-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-bold mb-6">Tailor Resume</h1>

            {/* STEP 1: Input */}
            {designStep === 'input' && (
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <Card>
                    <div className="flex gap-2 mb-4">
                      {['paste', 'upload'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                            activeTab === tab ? 'bg-primary/20 text-primary border border-primary/30' : 'text-text-secondary hover:text-text-primary'
                          }`}
                        >
                          {tab === 'paste' ? 'Paste Text' : 'Upload File'}
                        </button>
                      ))}
                    </div>

                    {activeTab === 'paste' ? (
                      <textarea
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste your resume text here..."
                        className="resume-text w-full min-h-[250px] bg-background/50 border border-text-secondary/20 rounded-xl p-4 text-sm focus:outline-none focus:border-primary/50 resize-y"
                      />
                    ) : (
                      <label className="flex flex-col items-center justify-center min-h-[250px] border-2 border-dashed border-text-secondary/30 rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                        {uploadLoading ? <Loader2 className="animate-spin text-primary" size={32} /> : (
                          <>
                            <Upload className="text-text-secondary mb-3" size={32} />
                            <p className="text-text-secondary text-sm">Upload PDF or DOCX resume</p>
                            <p className="text-text-secondary text-xs mt-1">Formatting will be preserved</p>
                          </>
                        )}
                        <input type="file" accept=".pdf,.docx" onChange={handleFileUpload} className="hidden" />
                      </label>
                    )}
                  </Card>

                  <Card className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-1.5">Job Title</label>
                      <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Senior Software Engineer"
                        className="w-full bg-background/50 border border-text-secondary/20 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-1.5">Company Name</label>
                      <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g. Google"
                        className="w-full bg-background/50 border border-text-secondary/20 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-1.5">Profile Image (Optional)</label>
                      <div className="flex items-center gap-3">
                        {profileImage && <img src={profileImage} alt="Profile" className="w-10 h-10 rounded-full object-cover border border-text-secondary/20" />}
                        <label className="flex items-center gap-2 px-3 py-2 bg-background/50 border border-text-secondary/20 rounded-xl text-sm cursor-pointer hover:border-primary/50 transition-colors">
                          <ImageIcon size={16} className="text-text-secondary" />
                          <span className="text-text-secondary">Upload Photo</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              const reader = new FileReader()
                              reader.onload = (ev) => setProfileImage(ev.target.result)
                              reader.readAsDataURL(file)
                            }
                          }} />
                        </label>
                        {profileImage && (
                          <button onClick={() => setProfileImage(null)} className="text-xs text-accent hover:underline">Remove</button>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-1.5">Job Description</label>
                      <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here..."
                        className="w-full min-h-[180px] bg-background/50 border border-text-secondary/20 rounded-xl p-4 text-sm focus:outline-none focus:border-primary/50 resize-y" />
                    </div>
                    <Button onClick={handleTailor} loading={isTailoring} className="w-full" size="lg">
                      <Wand2 size={20} /> Tailor My Resume
                    </Button>
                  </Card>
                </div>

                <Card className="flex flex-col items-center justify-center min-h-[500px] text-center">
                  <FileText className="text-text-secondary mb-4" size={48} />
                  <p className="text-text-secondary">Your tailored resume will appear here</p>
                  <p className="text-text-secondary text-sm mt-2">Upload a PDF/DOCX to preserve your original design</p>
                </Card>
              </div>
            )}

            {/* STEP 1.5: Analyzing */}
            {designStep === 'analyzing' && tailorResult && (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
                <Loader2 className="animate-spin text-primary" size={48} />
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold">Analyzing Original Match...</h2>
                  <p className="text-text-secondary">Your original CV matched the job description at:</p>
                </div>
                <div className="text-5xl font-bold text-primary">
                  {tailorResult.original_match_score || 0}%
                </div>
                <p className="text-text-secondary">Now tailoring to perfection (100%)...</p>
              </div>
            )}

            {/* STEP 2: Design Choice */}
            {designStep === 'design' && tailorResult && (
              <div className="space-y-6">
                <Card>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col items-center">
                        <MatchScore score={tailorResult.original_match_score || 0} size={100} />
                        <span className="text-xs font-medium text-text-secondary mt-1">Original</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <MatchScore score={tailorResult.match_score || 0} size={120} />
                        <span className="text-sm font-bold text-primary mt-1">Tailored</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-4 w-full">
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary mb-2">Missing Keywords</h3>
                        <KeywordBadge keywords={tailorResult.missing_keywords} type="missing" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-text-secondary mb-2">Added Keywords</h3>
                        <KeywordBadge keywords={tailorResult.added_keywords} type="added" />
                      </div>
                    </div>
                  </div>
                </Card>

                <DesignChoiceStep
                  canPreserveOriginal={preserveable}
                  structuredContent={tailoredContent}
                  originalDocument={originalDocument}
                  selectedChoice={designChoice}
                  onSelectChoice={setDesignChoice}
                  showFallbackMessage={!preserveable}
                />

                {designChoice === 'templates' && (
                  <Card>
                    <TemplateGallery
                      structuredContent={tailoredContent}
                      selectedId={galleryTemplateId}
                      onSelect={setGalleryTemplateId}
                      onConfirm={handleConfirmDesign}
                    />
                  </Card>
                )}

                <div className="flex gap-3">
                  <Button variant="secondary" onClick={() => setDesignStep('input')}>
                    <ArrowLeft size={16} /> Back
                  </Button>
                  {designChoice === 'original' && preserveable && (
                    <Button onClick={() => handleConfirmDesign('original')}>
                      Continue with Original Design <ArrowRight size={16} />
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Final Preview */}
            {designStep === 'preview' && tailoredContent && (
              <div className="space-y-4">
                <Card>
                  <div className="flex flex-col sm:flex-row items-center gap-6 mb-4">
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col items-center">
                        <MatchScore score={tailorResult?.original_match_score || 0} size={100} />
                        <span className="text-xs font-medium text-text-secondary mt-1">Original</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <MatchScore score={tailorResult?.match_score || 0} size={120} />
                        <span className="text-sm font-bold text-primary mt-1">Tailored</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-3 w-full">
                      <KeywordBadge keywords={tailorResult?.missing_keywords} type="missing" />
                      <KeywordBadge keywords={tailorResult?.added_keywords} type="added" />
                    </div>
                  </div>

                  <h3 className="text-sm font-medium text-text-secondary mb-3">
                    {selectedTemplateId === 'original' ? 'Your Original Design (Content Updated)' : `Template: ${selectedTemplateId}`}
                  </h3>
                  <TemplatePreview
                    templateId={selectedTemplateId}
                    structuredContent={tailoredContent}
                    originalDocument={originalDocument}
                    scale={0.65}
                  />

                  <div className="flex flex-wrap gap-2 mt-4">
                    <Button size="sm" onClick={handleDownloadPDF} loading={pdfLoading}>
                      <Download size={16} /> Download PDF
                    </Button>
                    <Button size="sm" variant="secondary" onClick={handleCopy}>
                      <Copy size={16} /> Copy Text
                    </Button>
                    <Button size="sm" variant="secondary" onClick={handleSave} loading={saving}>
                      <Save size={16} /> Save to Dashboard
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDesignStep('design')}>
                      Change Design
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <MobileNav />

      <Modal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} title="Monthly Limit Reached">
        <p className="text-text-secondary mb-6">You've used all 5 free tailorings this month. Upgrade coming soon — follow us for updates!</p>
        <Button className="w-full" onClick={() => setShowUpgradeModal(false)}>Got it</Button>
      </Modal>
    </div>
  )
}
