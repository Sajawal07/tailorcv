import { useState, useCallback } from 'react'
import { supabase } from '../services/supabaseClient'
import { tailorResume } from '../services/groqService'
import { getCurrentMonth, FREE_TIER_LIMIT } from '../utils/helpers'
import useStore from '../store/useStore'

export function useResume() {
  const { profile, setProfile, setShowUpgradeModal } = useStore()
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(false)

  const checkUsageLimit = useCallback(async () => {
    if (!profile) return true
    const currentMonth = getCurrentMonth()
    let count = profile.tailoring_count

    if (profile.reset_month !== currentMonth) {
      const { data } = await supabase
        .from('users')
        .update({ tailoring_count: 0, reset_month: currentMonth })
        .eq('id', profile.id)
        .select()
        .single()
      if (data) { setProfile(data); count = 0 }
    }

    if (profile.plan === 'free' && count >= FREE_TIER_LIMIT) {
      setShowUpgradeModal(true)
      return false
    }
    return true
  }, [profile, setProfile, setShowUpgradeModal])

  const incrementUsage = useCallback(async () => {
    if (!profile) return
    const { data } = await supabase
      .from('users')
      .update({ tailoring_count: (profile.tailoring_count || 0) + 1 })
      .eq('id', profile.id)
      .select()
      .single()
    if (data) setProfile(data)
  }, [profile, setProfile])

  const tailor = useCallback(async (inputDoc, jobDescription) => {
    const allowed = await checkUsageLimit()
    if (!allowed) throw new Error('LIMIT_REACHED')
    const result = await tailorResume(inputDoc, jobDescription)
    await incrementUsage()
    return result
  }, [checkUsageLimit, incrementUsage])

  const saveResume = useCallback(async (resumeData) => {
    if (!profile) throw new Error('Not authenticated')
    const { data, error } = await supabase
      .from('resumes')
      .insert({
        user_id: profile.id,
        original_resume: resumeData.original_resume,
        tailored_resume: resumeData.tailored_resume,
        job_description: resumeData.job_description,
        match_score: resumeData.match_score,
        job_title: resumeData.job_title,
        company_name: resumeData.company_name,
        template_id: resumeData.template_id || 'original',
        original_format_data: resumeData.original_format_data || null,
        sections: resumeData.sections || null,
        structured_content: resumeData.sections || null,
      })
      .select()
      .single()
    if (error) throw error
    return data
  }, [profile])

  const fetchResumes = useCallback(async () => {
    if (!profile) return []
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setResumes(data || [])
      return data || []
    } finally {
      setLoading(false)
    }
  }, [profile])

  const deleteResume = useCallback(async (id) => {
    const { error } = await supabase.from('resumes').delete().eq('id', id)
    if (error) throw error
    setResumes((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const getStats = useCallback((resumeList) => {
    const list = resumeList || resumes
    const scores = list.map((r) => r.match_score).filter(Boolean)
    return {
      totalTailored: list.length,
      avgMatchScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      applicationsSent: list.length,
    }
  }, [resumes])

  return { resumes, loading, tailor, saveResume, fetchResumes, deleteResume, getStats, checkUsageLimit }
}
