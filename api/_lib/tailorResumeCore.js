/**
 * Groq tailoring — dynamic sections array, validation, no formatting in AI.
 */
import { sectionsToText } from '../../src/utils/resumeStructured.js'
import { validateAndRestoreSections, validateHeader } from '../../src/utils/sectionValidatorCore.js'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

const SYSTEM_PROMPT = `You are an expert resume writer and ATS optimization specialist.
You tailor resume CONTENT only — never formatting, layout, fonts, or colors.
Always respond in JSON format only.

CRITICAL RULES:
- You MUST preserve EVERY section present in the input, including Languages, Certificates, References, Projects, Awards, Volunteer Experience, and Publications.
- Do NOT omit any section. Do NOT reorder sections.
- If a section does not need tailoring (e.g. References, Languages), copy its content UNCHANGED.
- Return ALL original sections in your JSON response, in their original order.
- Only modify the "content" field inside each section — never change id, title, or type.

DEGREE HIERARCHY RULE (VERY IMPORTANT):
The education hierarchy from lowest to highest is: Matric < FA/Intermediate < BA/BSc < BS/BCS/BBA < MS/MBA < PhD.
If the job requires a minimum degree at any level, and the candidate's resume shows a HIGHER degree in this hierarchy, do NOT list the lower degree as a missing keyword.
Example: Job requires "FA or Intermediate" — if resume has "BA", "BS", "BCS", or any bachelor's degree or higher, do NOT add "FA" or "Intermediate" to missing_keywords. The higher degree already satisfies the requirement.
NEVER flag a missing degree if the candidate has a degree that is equal to or higher in the hierarchy.`

function buildStructuredPrompt(inputDoc, jobDescription) {
  const payload = {
    header: inputDoc.header,
    sections: inputDoc.sections.map(({ id, title, type, content }) => ({ id, title, type, content })),
  }

  return `Here is resume content broken into sections (NO formatting data — content only):
${JSON.stringify(payload, null, 2)}

Here is the job description:
${jobDescription}

Tailor ONLY the text/content inside each section to match this job description.
Do NOT change section ids, titles, types, or order.
Do NOT omit any section. Copy unchanged any section that does not need tailoring.

Return ONLY a JSON object:
{
  "header": { "name": "...", "subtitle": "...", "contact": { "email": "...", "phone": "...", "location": "...", "linkedin": "..." } },
  "sections": [
    { "id": "summary", "title": "Summary", "type": "paragraph", "content": "..." },
    { "id": "skills", "title": "Skills", "type": "skill-grid", "content": [{ "name": "...", "level": 85 }] }
  ],
  "original_match_score": number (0-100),
  "match_score": number (0-100),
  "missing_keywords": ["..."],
  "added_keywords": ["..."],
  "improvements": ["..."]
}`
}

function parseAIResponse(content) {
  let cleaned = content.trim()
  if (cleaned.startsWith('```')) cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
  return JSON.parse(cleaned)
}

export async function tailorResumeWithGroq(inputDoc, jobDescription, apiKey) {
  if (!apiKey) throw new Error('SERVER_CONFIG_ERROR')
  if (!inputDoc?.sections?.length || !jobDescription?.trim()) throw new Error('VALIDATION_ERROR')

  const groqResponse = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildStructuredPrompt(inputDoc, jobDescription) },
      ],
      temperature: 0.5,
      max_tokens: 8192,
      response_format: { type: 'json_object' },
    }),
  })

  if (!groqResponse.ok) throw new Error('GROQ_API_ERROR')

  const data = await groqResponse.json()
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('GROQ_API_ERROR')

  const parsed = parseAIResponse(content)

  // Validate — restore any missing sections from original
  const header = validateHeader(inputDoc.header, parsed.header)
  const { sections, warnings, hadMissingSections } = validateAndRestoreSections(inputDoc.sections, parsed.sections)

  const mergedDoc = { header, sections }

  return {
    sections: mergedDoc,
    header,
    sectionList: sections,
    tailored_resume: sectionsToText(mergedDoc),
    original_match_score: parsed.original_match_score ?? 0,
    match_score: parsed.match_score ?? 100,
    missing_keywords: parsed.missing_keywords ?? [],
    added_keywords: parsed.added_keywords ?? [],
    improvements: parsed.improvements ?? [],
    validation_warnings: warnings,
    had_missing_sections: hadMissingSections,
  }
}
