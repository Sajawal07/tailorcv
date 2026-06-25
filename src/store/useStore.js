import { create } from 'zustand'

const useStore = create((set) => ({
  user: null,
  profile: null,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),

  // Tailoring state
  resumeText: '',
  jobDescription: '',
  jobTitle: '',
  companyName: '',
  profileImage: null,
  tailorResult: null,
  isTailoring: false,

  // Structured resume + format preservation
  structuredContent: null,
  formatData: null,
  preserveable: false,
  originalDocument: null,
  selectedTemplateId: 'original',
  designStep: 'input', // 'input' | 'design' | 'preview'

  setResumeText: (resumeText) => set({ resumeText }),
  setJobDescription: (jobDescription) => set({ jobDescription }),
  setJobTitle: (jobTitle) => set({ jobTitle }),
  setCompanyName: (companyName) => set({ companyName }),
  setProfileImage: (profileImage) => set({ profileImage }),
  setTailorResult: (tailorResult) => set({ tailorResult }),
  setIsTailoring: (isTailoring) => set({ isTailoring }),
  setStructuredContent: (structuredContent) => set({ structuredContent }),
  setFormatData: (formatData) => set({ formatData }),
  setPreserveable: (preserveable) => set({ preserveable }),
  setOriginalDocument: (originalDocument) => set({ originalDocument }),
  setSelectedTemplateId: (selectedTemplateId) => set({ selectedTemplateId }),
  setDesignStep: (designStep) => set({ designStep }),

  resetTailorForm: () =>
    set({
      resumeText: '',
      jobDescription: '',
      jobTitle: '',
      companyName: '',
      profileImage: null,
      tailorResult: null,
      isTailoring: false,
      structuredContent: null,
      formatData: null,
      preserveable: false,
      originalDocument: null,
      selectedTemplateId: 'original',
      designStep: 'input',
    }),

  showUpgradeModal: false,
  setShowUpgradeModal: (show) => set({ showUpgradeModal: show }),
}))

export default useStore
