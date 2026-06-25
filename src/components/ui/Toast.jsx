import { Toaster } from 'react-hot-toast'

/** Global toast notification provider */
export default function Toast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#1e293b',
          color: '#f1f5f9',
          border: '1px solid rgba(148,163,184,0.2)',
          borderRadius: '12px',
        },
        success: {
          iconTheme: { primary: '#10b981', secondary: '#f1f5f9' },
        },
        error: {
          iconTheme: { primary: '#ef4444', secondary: '#f1f5f9' },
        },
      }}
    />
  )
}
