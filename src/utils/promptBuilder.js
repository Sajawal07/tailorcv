/**
 * Builds the user prompt for Groq resume tailoring API
 */
export function buildTailorPrompt(resumeText, jobDescription) {
  return `Here is the candidate's resume:
${resumeText}

Here is the job description:
${jobDescription}

Please tailor the resume to match this job. Return ONLY a JSON object with these fields:
{
  "tailored_resume": "string (full tailored resume text)",
  "match_score": "number (0-100, how well tailored resume matches JD)",
  "missing_keywords": ["array of strings (important keywords from JD not in original resume)"],
  "added_keywords": ["array of strings (keywords added to tailored resume)"],
  "improvements": ["array of strings (list of changes made)"]
}`
}

export const SYSTEM_PROMPT =
  'You are an expert resume writer and ATS optimization specialist. Your job is to tailor resumes to match job descriptions perfectly. Always respond in JSON format only.'
