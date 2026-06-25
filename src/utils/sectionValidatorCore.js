export function validateAndRestoreSections(inputSections, outputSections) {
  const input = normalizeSections(inputSections)
  const output = normalizeSections(outputSections)
  const outputMap = new Map(output.map((s) => [s.id, s]))
  const warnings = []
  const restored = []

  for (const inputSec of input) {
    if (inputSec.id === 'header') continue
    const outSec = outputMap.get(inputSec.id)
    if (!outSec) {
      warnings.push(`Section "${inputSec.title}" (${inputSec.id}) missing from AI output — restored original`)
      restored.push({ ...inputSec })
    } else {
      restored.push({
        ...inputSec,
        title: outSec.title || inputSec.title,
        type: inputSec.type,
        content: outSec.content ?? inputSec.content,
        metadata: inputSec.metadata,
      })
      outputMap.delete(inputSec.id)
    }
  }

  for (const [, extra] of outputMap) {
    if (extra.id !== 'header') restored.push(extra)
  }

  if (warnings.length) console.warn('[sectionValidator]', warnings.join('; '))
  return { sections: restored, warnings, hadMissingSections: warnings.length > 0 }
}

export function validateHeader(inputHeader, outputHeader) {
  if (!outputHeader) return inputHeader || { name: '', subtitle: '', contact: {} }
  return {
    name: outputHeader.name ?? inputHeader?.name ?? '',
    subtitle: outputHeader.subtitle ?? inputHeader?.subtitle ?? '',
    contact: {
      email: outputHeader.contact?.email ?? inputHeader?.contact?.email ?? '',
      phone: outputHeader.contact?.phone ?? inputHeader?.contact?.phone ?? '',
      location: outputHeader.contact?.location ?? inputHeader?.contact?.location ?? '',
      linkedin: outputHeader.contact?.linkedin ?? inputHeader?.contact?.linkedin ?? '',
    },
  }
}

function normalizeSections(sections) {
  if (!sections) return []
  if (Array.isArray(sections)) return sections
  return []
}

export function getSectionIds(sections) {
  return normalizeSections(sections).map((s) => s.id)
}

export function compareSectionCounts(input, output) {
  const inputIds = getSectionIds(input).filter((id) => id !== 'header')
  const outputIds = getSectionIds(output).filter((id) => id !== 'header')
  return { inputCount: inputIds.length, outputCount: outputIds.length, missing: inputIds.filter((id) => !outputIds.includes(id)) }
}
