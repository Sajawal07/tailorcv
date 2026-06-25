import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Wand2, FileText, TrendingUp, Send } from 'lucide-react'
import Sidebar, { MobileNav } from '../components/layout/Sidebar'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { useAuth } from '../hooks/useAuth'
import { useResume } from '../hooks/useResume'
import { getDisplayName, formatDate } from '../utils/helpers'

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-28 rounded-xl" />
        ))}
      </div>
      <div className="skeleton h-64 rounded-xl" />
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, profile, loading: authLoading } = useAuth()
  const { resumes, loading, fetchResumes, getStats } = useResume()

  useEffect(() => {
    fetchResumes()
  }, [fetchResumes])

  const stats = getStats(resumes)
  const recentResumes = resumes.slice(0, 5)
  const displayName = getDisplayName(user, profile)

  const statCards = [
    { icon: FileText, label: 'Total Resumes Tailored', value: stats.totalTailored, color: 'text-primary' },
    { icon: TrendingUp, label: 'Average Match Score', value: `${stats.avgMatchScore}%`, color: 'text-accent' },
    { icon: Send, label: 'Applications Sent', value: stats.applicationsSent, color: 'text-success' },
  ]

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 pt-16 lg:pt-0 lg:pl-0 pb-20 lg:pb-0">
        <div className="p-6 lg:p-8 max-w-5xl">
          {authLoading || loading ? (
            <DashboardSkeleton />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-2xl font-bold">Welcome back, {displayName}!</h1>
                  <p className="text-text-secondary text-sm mt-1">
                    {profile?.plan === 'free'
                      ? `${profile?.tailoring_count || 0}/5 tailorings used this month`
                      : 'Unlimited tailorings'}
                  </p>
                </div>
                <Button onClick={() => navigate('/tailor')}>
                  <Wand2 size={18} />
                  New Tailoring
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {statCards.map((stat, i) => (
                  <Card key={i}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                        <stat.icon className={stat.color} size={20} />
                      </div>
                      <div>
                        <p className="text-text-secondary text-xs">{stat.label}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Recent resumes */}
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Recent Resumes</h2>
                  <Link to="/history" className="text-primary text-sm hover:underline">
                    View all
                  </Link>
                </div>
                {recentResumes.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="mx-auto text-text-secondary mb-3" size={40} />
                    <p className="text-text-secondary mb-4">No tailored resumes yet</p>
                    <Button size="sm" onClick={() => navigate('/tailor')}>
                      Tailor Your First Resume
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentResumes.map((resume) => (
                      <div
                        key={resume.id}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-background/50 transition-colors cursor-pointer"
                        onClick={() => navigate('/history')}
                      >
                        <div>
                          <p className="font-medium text-sm">{resume.job_title || 'Untitled'}</p>
                          <p className="text-text-secondary text-xs">{resume.company_name}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="primary">{resume.match_score}%</Badge>
                          <span className="text-text-secondary text-xs">{formatDate(resume.created_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </div>
      </div>
      <MobileNav />
    </div>
  )
}
