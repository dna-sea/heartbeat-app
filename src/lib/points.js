/**
 * Calculate points awarded for a conversation.
 * @param {Object} conversation - The conversation being logged
 * @param {Object|null} previousConversation - Most recent prior conversation with same contact (null if first)
 * @returns {{ total: number, breakdown: Array<{reason: string, points: number}> }}
 */
export function calculatePoints(conversation, previousConversation) {
  const breakdown = []

  // Base points for any conversation
  breakdown.push({ reason: 'Logged a conversation', points: 10 })

  // Duration bonus (20+ replaces 10+, not additive)
  if (conversation.duration === 'over_20') {
    breakdown.push({ reason: '20+ minute conversation', points: 25 })
  } else if (conversation.duration === 'ten_to_20') {
    breakdown.push({ reason: '10+ minute conversation', points: 15 })
  }

  // Phase bonus (4-5 replaces 3+, not additive)
  if (conversation.phase_reached >= 4) {
    breakdown.push({ reason: 'Reached Phase 4–5', points: 15 })
  } else if (conversation.phase_reached >= 3) {
    breakdown.push({ reason: 'Shared your story (Phase 3+)', points: 10 })
  }

  // Attitude improvement
  if (
    previousConversation &&
    conversation.contact_attitude_after > previousConversation.contact_attitude_after
  ) {
    breakdown.push({ reason: 'Contact attitude improved', points: 20 })
  }

  // Vote NO conversion
  if (
    conversation.vote_likelihood_after === 'yes' &&
    (!previousConversation || previousConversation.vote_likelihood_after !== 'yes')
  ) {
    breakdown.push({ reason: 'Contact would vote NO!', points: 30 })
  }

  // New deflection reported
  if (conversation.deflection_other && conversation.deflection_other.trim().length > 0) {
    breakdown.push({ reason: 'Reported a new deflection', points: 10 })
  }

  // Detailed "what worked"
  if (conversation.what_worked && conversation.what_worked.length >= 50) {
    breakdown.push({ reason: 'Detailed "what worked"', points: 5 })
  }

  // Follow-up conversation bonus
  if (previousConversation) {
    breakdown.push({ reason: 'Follow-up conversation', points: 15 })
  }

  const total = breakdown.reduce((sum, item) => sum + item.points, 0)
  return { total, breakdown }
}
