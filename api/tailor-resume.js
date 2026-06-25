import { tailorResumeWithGroq } from './_lib/tailorResumeCore.js'
import { parseTextToSections } from '../../src/utils/sectionParser.js'
import { createResumeDocument } from '../../src/utils/resumeStructured.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { inputDoc, sections, resumeText, jobDescription } = req.body || {}

  let doc = inputDoc
  if (!doc?.sections) {
    doc = sections?.header ? sections : parseTextToSections(resumeText || '')
  }
  if (!doc?.sections?.length) doc = createResumeDocument()

  try {
    const result = await tailorResumeWithGroq(doc, jobDescription, process.env.GROQ_API_KEY)
    return res.status(200).json(result)
  } catch (err) {
    if (err.message === 'SERVER_CONFIG_ERROR') return res.status(500).json({ error: 'Server configuration error' })
    if (err.message === 'VALIDATION_ERROR') return res.status(400).json({ error: 'inputDoc and jobDescription are required' })
    return res.status(502).json({ error: 'GROQ_API_ERROR' })
  }
}
