/**
 * Calls the Vercel serverless function — passes full sections document.
 */
export async function tailorResume(inputDoc, jobDescription) {
  const response = await fetch('/api/tailor-resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inputDoc, jobDescription }),
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    if (data.error === 'GROQ_API_ERROR' || response.status === 502) throw new Error('GROQ_API_ERROR')
    if (response.status === 404) throw new Error('API_NOT_FOUND')
    throw new Error(data.error || 'TAILOR_FAILED')
  }

  return response.json()
}
