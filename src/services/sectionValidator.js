import { validateAndRestoreSections, validateHeader, compareSectionCounts } from '../utils/sectionValidatorCore'

export { validateAndRestoreSections, validateHeader, compareSectionCounts }

export function validateTailorOutput(inputDoc, aiResponse) {
  const inputSections = inputDoc?.sections || []
  const outputSections = aiResponse?.sections || []

  const { sections, warnings, hadMissingSections } = validateAndRestoreSections(inputSections, outputSections)
  const header = validateHeader(inputDoc?.header, aiResponse?.header)

  const comparison = compareSectionCounts(inputSections, outputSections)

  return {
    header,
    sections,
    warnings,
    hadMissingSections,
    comparison,
    match_score: aiResponse?.match_score ?? 0,
    missing_keywords: aiResponse?.missing_keywords ?? [],
    added_keywords: aiResponse?.added_keywords ?? [],
    improvements: aiResponse?.improvements ?? [],
  }
}
