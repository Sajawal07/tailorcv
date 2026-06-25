import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Wand2, BarChart3, Download, Upload, FileText, Star } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const features = [
  {
    icon: Wand2,
    title: 'AI-Powered Tailoring',
    description: 'Our AI rewrites your resume to match job descriptions, optimizing keywords and phrasing for maximum impact.',
  },
  {
    icon: BarChart3,
    title: 'ATS Score Checker',
    description: 'Get an instant match score showing how well your resume aligns with the job description and ATS systems.',
  },
  {
    icon: Download,
    title: 'One-Click PDF Export',
    description: 'Download your tailored resume as a professional PDF ready to submit to any job application.',
  },
]

const steps = [
  { icon: Upload, step: '01', title: 'Upload Resume', description: 'Paste your resume text or upload a PDF file.' },
  { icon: FileText, step: '02', title: 'Paste Job Description', description: 'Add the job title, company, and full job description.' },
  { icon: Download, step: '03', title: 'Download Tailored Resume', description: 'Get your ATS-optimized resume in seconds.' },
]

const testimonials = [
  {
    name: 'Ayesha Khan',
    role: 'Software Engineer, Karachi',
    text: 'TailorCV helped me land 3 interviews in one week! The ATS score feature is a game changer.',
    rating: 5,
  },
  {
    name: 'James Mitchell',
    role: 'Product Manager, London',
    text: 'I was getting zero callbacks. After using TailorCV, my response rate went from 5% to 40%.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Data Analyst, Bangalore',
    text: 'The keyword matching is incredible. It found gaps I never knew existed in my resume.',
    rating: 5,
  },
]

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
}

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div {...fadeUp}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-text-secondary mb-6">
              <Sparkles size={16} className="text-primary" />
              AI-Powered Resume Optimization
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
              Beat the ATS.{' '}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Land the Interview.
              </span>
            </h1>
            <p className="text-xl text-text-secondary mb-10 max-w-2xl mx-auto">
              Paste your resume + job description. AI tailors it in seconds.
            </p>
            <Button size="lg" onClick={() => navigate('/signup')}>
              <Wand2 size={20} />
              Tailor My Resume Free
            </Button>
            <p className="text-text-secondary text-sm mt-4">Free — 5 tailorings per month. No credit card required.</p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-12">
            Everything you need to{' '}
            <span className="text-primary">stand out</span>
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.1 }}>
                <Card hover className="h-full">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                    <feature.icon className="text-primary" size={24} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-surface/30">
        <div className="max-w-4xl mx-auto">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-12">
            How it works
          </motion.h2>
          <div className="space-y-8">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                {...fadeUp}
                transition={{ delay: i * 0.15 }}
                className="flex items-start gap-6 glass rounded-xl p-6"
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <step.icon className="text-white" size={24} />
                </div>
                <div>
                  <span className="text-primary text-sm font-bold">{step.step}</span>
                  <h3 className="text-xl font-semibold mb-1">{step.title}</h3>
                  <p className="text-text-secondary">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...fadeUp} className="text-3xl font-bold text-center mb-12">
            Loved by job seekers worldwide
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} {...fadeUp} transition={{ delay: i * 0.1 }}>
                <Card className="h-full">
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed mb-4">"{t.text}"</p>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-text-secondary text-xs">{t.role}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <motion.div {...fadeUp} className="max-w-2xl mx-auto text-center glass rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to land your dream job?</h2>
          <p className="text-text-secondary mb-8">Join thousands of job seekers who beat the ATS with TailorCV.</p>
          <Button size="lg" onClick={() => navigate('/signup')}>
            Get Started Free
          </Button>
        </motion.div>
      </section>

      <Footer />
    </div>
  )
}
