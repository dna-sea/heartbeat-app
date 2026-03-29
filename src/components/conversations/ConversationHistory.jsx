import { DURATIONS, PHASES, RATINGS, ATTITUDES } from '../../lib/constants'

export default function ConversationHistory({ conversations, loading }) {
  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <div className="animate-spin rounded-full h-5 w-5 border-2 border-navy border-t-gold" />
      </div>
    )
  }

  if (conversations.length === 0) {
    return <p className="text-mid-gray text-sm text-center py-4">No conversations yet.</p>
  }

  return (
    <div className="space-y-3">
      {conversations.map((convo) => {
        const rating = RATINGS.find((r) => r.value === convo.rating)
        const phase = PHASES.find((p) => p.value === convo.phase_reached)
        const attitude = ATTITUDES.find((a) => a.value === convo.contact_attitude_after)
        const duration = DURATIONS.find((d) => d.value === convo.duration)

        return (
          <div key={convo.id} className="bg-white rounded-xl border border-light-gray p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-dark-gray font-medium">
                {new Date(convo.conversation_date).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                })}
              </span>
              <div className="flex items-center gap-2">
                {rating && <span title={rating.label}>{rating.emoji}</span>}
                <span className="text-xs text-gold font-bold">+{convo.points_awarded} pts</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {duration && (
                <span className="px-2 py-0.5 rounded-full bg-navy/5 text-navy/70">{duration.label}</span>
              )}
              {phase && (
                <span className="px-2 py-0.5 rounded-full bg-teal/10 text-teal">Phase {phase.value}</span>
              )}
              {attitude && (
                <span className="px-2 py-0.5 rounded-full bg-gold/10 text-gold">{attitude.emoji} {attitude.label}</span>
              )}
            </div>
            {convo.what_worked && (
              <p className="mt-2 text-xs text-dark-gray">
                <strong className="text-teal">What worked:</strong> {convo.what_worked}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
