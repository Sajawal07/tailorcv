/**
 * General helper utilities
 */

/** Format date for display */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** Get current month key for usage tracking (YYYY-MM) */
export function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7)
}

/** Free tier monthly limit */
export const FREE_TIER_LIMIT = 5

/** Validate email format */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/** Truncate text with ellipsis */
export function truncate(text, maxLength = 100) {
  if (!text) return ''
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
}

/** Parse JSON from AI response (handles markdown code blocks) */
export function parseAIResponse(content) {
  let cleaned = content.trim()
  // Strip markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
  }
  return JSON.parse(cleaned)
}

/** Calculate average from array of numbers */
export function average(numbers) {
  if (!numbers.length) return 0
  return Math.round(numbers.reduce((a, b) => a + b, 0) / numbers.length)
}

/** Get display name from user object */
export function getDisplayName(user, profile) {
  return (
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'User'
  )
}
