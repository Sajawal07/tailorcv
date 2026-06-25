/**
 * Test fixture: Aalqa Ali-style resume with all sections.
 * Run: node src/tests/sectionPipeline.test.js
 */
import { parseTextToSections } from '../utils/sectionParser.js'
import { validateAndRestoreSections } from '../utils/sectionValidatorCore.js'
import { sectionsToText } from '../utils/resumeStructured.js'

const AALQA_RESUME = `Aalqa Ali
Marketing Specialist
aalqa@email.com | +92 300 1234567 | Karachi, Pakistan

Summary
Results-driven marketing professional with 5+ years of experience in digital marketing, brand strategy, and campaign management.

Professional Experience
Marketing Manager | ABC Company | 2020 – Present
• Led digital campaigns increasing engagement by 45%
• Managed social media strategy across 4 platforms
• Coordinated with sales team on lead generation

Marketing Executive | XYZ Ltd | 2017 – 2020
• Executed email marketing campaigns
• Analyzed campaign performance metrics

Education
MBA Marketing | University of Karachi | 2015 – 2017
BBA | Karachi University | 2011 – 2015

Skills
Digital Marketing    90%
SEO                  85%
Google Analytics     80%
Content Strategy     75%
Social Media         88%
Brand Management     82%

Languages
English — Fluent
Urdu — Native
Arabic — Intermediate

Certificates
Google Ads Certification
HubSpot Inbound Marketing
Facebook Blueprint

References
Available upon request
Mr. Ahmed Khan, Director ABC Company, ahmed@abc.com
`

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`)
}

function run() {
  const doc = parseTextToSections(AALQA_RESUME)
  const ids = doc.sections.map((s) => s.id)

  assert(doc.header.name === 'Aalqa Ali', 'name parsed')
  assert(doc.header.subtitle === 'Marketing Specialist', 'subtitle parsed')
  assert(doc.header.contact.email.includes('aalqa'), 'email in header contact')
  assert(ids.includes('summary'), 'summary section')
  assert(ids.includes('experience'), 'experience section')
  assert(ids.includes('education'), 'education section')
  assert(ids.includes('skills'), 'skills section')
  assert(ids.includes('languages'), 'languages section MUST exist')
  assert(ids.includes('certificates'), 'certificates section MUST exist')
  assert(ids.includes('references'), 'references section MUST exist')
  assert(!ids.includes('seo-85'), 'skill lines must not become separate sections')

  const skills = doc.sections.find((s) => s.id === 'skills')
  assert(skills, 'skills section exists')
  assert(skills.type === 'skill-grid', 'skills is skill-grid type')
  assert(skills.content.length >= 4, `skills parsed as grid items, got ${skills.content.length}`)

  // Simulate AI dropping languages, certificates, references
  const aiOutput = doc.sections
    .filter((s) => !['languages', 'certificates', 'references'].includes(s.id))
    .map((s) => ({ ...s, content: s.id === 'summary' ? 'Tailored summary text' : s.content }))

  const { sections: restored, hadMissingSections } = validateAndRestoreSections(doc.sections, aiOutput)
  assert(hadMissingSections, 'validator detects missing sections')
  assert(restored.find((s) => s.id === 'languages'), 'languages restored')
  assert(restored.find((s) => s.id === 'certificates'), 'certificates restored')
  assert(restored.find((s) => s.id === 'references'), 'references restored')
  assert(restored.length === doc.sections.length, 'section count preserved after validation')

  const text = sectionsToText({ header: doc.header, sections: restored })
  assert(text.toUpperCase().includes('LANGUAGES'), 'languages in text output')
  assert(text.toUpperCase().includes('CERTIFICATES'), 'certificates in text output')
  assert(text.toUpperCase().includes('REFERENCES'), 'references in text output')

  console.log('✅ All section pipeline tests passed')
  console.log(`   Sections found: ${ids.join(', ')}`)
}

run()
