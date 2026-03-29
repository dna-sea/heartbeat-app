import { useAuth } from '../../hooks/useAuth'
import { getLevelForPoints } from '../../lib/constants'

export default function Leaderboard({ entries, loading }) {
  const { user } = useAuth()

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-navy border-t-gold" />
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-mid-gray text-sm">No participants yet. Be the first to log a conversation!</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, index) => {
        const rank = index + 1
        const isMe = entry.id === user?.id
        const level = getLevelForPoints(entry.points)

        return (
          <div
            key={entry.id}
            className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
              isMe
                ? 'bg-gold/10 border-2 border-gold'
                : 'bg-white border border-light-gray'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
              rank <= 3 ? 'bg-gold text-navy' : 'bg-navy/5 text-navy/60'
            }`}>
              {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-dark-gray text-sm truncate">
                  {entry.display_name}
                </span>
                {isMe && <span className="text-xs text-gold font-bold">(you)</span>}
              </div>
              <div className="flex items-center gap-2 text-xs text-mid-gray">
                <span>{level.badge} {level.title}</span>
                <span>&middot;</span>
                <span>{entry.conversation_count || 0} convos</span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-sm font-bold text-navy">{entry.points}</div>
              <div className="text-[10px] text-mid-gray">pts</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
