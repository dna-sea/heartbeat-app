export const REGIONS = [
  { value: 'north_sound', label: 'North Sound' },
  { value: 'sw_wa', label: 'SW WA' },
  { value: 'central', label: 'Central' },
  { value: 'eastern', label: 'Eastern' },
  { value: 'south_sound', label: 'South Sound' },
  { value: 'seattle', label: 'Seattle' },
]

export const RELATIONSHIPS = [
  { value: 'family', label: 'Family' },
  { value: 'friend', label: 'Friend' },
  { value: 'neighbor', label: 'Neighbor' },
  { value: 'coworker', label: 'Coworker' },
  { value: 'community', label: 'Community' },
  { value: 'other', label: 'Other' },
]

export const DURATIONS = [
  { value: 'under_5', label: '< 5 min' },
  { value: 'five_to_10', label: '5–10 min' },
  { value: 'ten_to_20', label: '10–20 min' },
  { value: 'over_20', label: '20+ min' },
]

export const PHASES = [
  { value: 1, label: 'Opened with Curiosity' },
  { value: 2, label: 'Went Deeper' },
  { value: 3, label: 'Shared My Story' },
  { value: 4, label: 'Connected Experiences' },
  { value: 5, label: 'Closed with Respect' },
]

export const KEY_MESSAGES = [
  { value: 'km1_outings', label: 'KM1: Forces Outings' },
  { value: 'km2_exams', label: 'KM2: Genital Exams' },
  { value: 'km3_funder', label: 'KM3: Out-of-State Funder' },
  { value: 'other', label: 'Other' },
]

export const DEFLECTIONS = [
  { value: 'fairness_sports', label: 'Fairness in sports' },
  { value: 'parents_rights', label: "Parents' rights" },
  { value: 'schools_hiding', label: 'Schools hiding things' },
  { value: 'why_care', label: 'Why should I care' },
  { value: 'other', label: 'Other' },
]

export const ATTITUDES = [
  { value: 1, label: 'Firmly Opposed', emoji: '😠' },
  { value: 2, label: 'Leaning Opposed', emoji: '😟' },
  { value: 3, label: 'Unsure-Persuadable', emoji: '🤔' },
  { value: 4, label: 'Leaning Supportive', emoji: '🙂' },
  { value: 5, label: 'Firmly Supportive', emoji: '😊' },
]

export const VOTE_LIKELIHOODS = [
  { value: 'yes', label: 'Yes' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'unlikely', label: 'Unlikely' },
  { value: 'didnt_ask', label: "Didn't ask" },
]

export const RATINGS = [
  { value: 1, emoji: '😓', label: 'Difficult' },
  { value: 2, emoji: '😐', label: 'Tough' },
  { value: 3, emoji: '🙂', label: 'Okay' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '🌟', label: 'Breakthrough' },
]

export const LEVELS = [
  { level: 1, title: 'Listener', threshold: 0, badge: '👂' },
  { level: 2, title: 'Conversation Starter', threshold: 50, badge: '💬' },
  { level: 3, title: 'Story Sharer', threshold: 150, badge: '💛' },
  { level: 4, title: 'Bridge Builder', threshold: 350, badge: '🌉' },
  { level: 5, title: 'Community Champion', threshold: 600, badge: '🌟' },
  { level: 6, title: 'Heart Changer', threshold: 1000, badge: '❤️' },
  { level: 7, title: 'Movement Maker', threshold: 1500, badge: '🔥' },
]

export function getLevelForPoints(points) {
  let current = LEVELS[0]
  for (const level of LEVELS) {
    if (points >= level.threshold) current = level
    else break
  }
  return current
}

export function getNextLevel(points) {
  for (const level of LEVELS) {
    if (points < level.threshold) return level
  }
  return null
}
