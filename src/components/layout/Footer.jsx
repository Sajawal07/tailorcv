import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-text-secondary/10 bg-surface/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-primary" size={20} />
              <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                TailorCV
              </span>
            </div>
            <p className="text-text-secondary text-sm max-w-sm">
              Beat the ATS. Land the Interview. AI-powered resume tailoring for job seekers worldwide.
            </p>
          </div>

          {/* Product links */}
          <div>
            <h4 className="font-semibold text-text-primary mb-3 text-sm">Product</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link to="/tailor" className="hover:text-text-primary transition-colors">Tailor Resume</Link></li>
              <li><Link to="/dashboard" className="hover:text-text-primary transition-colors">Dashboard</Link></li>
              <li><Link to="/history" className="hover:text-text-primary transition-colors">History</Link></li>
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-semibold text-text-primary mb-3 text-sm">Account</h4>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li><Link to="/login" className="hover:text-text-primary transition-colors">Login</Link></li>
              <li><Link to="/signup" className="hover:text-text-primary transition-colors">Sign Up</Link></li>
              <li><Link to="/settings" className="hover:text-text-primary transition-colors">Settings</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-text-secondary/10 mt-8 pt-8 text-center text-text-secondary text-sm">
          © {new Date().getFullYear()} TailorCV. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
