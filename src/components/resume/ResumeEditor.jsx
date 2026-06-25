export default function ResumeEditor({ value, onChange, readOnly = false, placeholder = 'Your tailored resume will appear here...' }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      readOnly={readOnly}
      placeholder={placeholder}
      className="resume-text w-full min-h-[400px] bg-background/50 border border-text-secondary/20 rounded-xl p-4 text-text-primary text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 resize-y transition-all"
    />
  )
}
