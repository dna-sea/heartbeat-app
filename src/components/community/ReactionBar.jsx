import { useAuth } from '../../hooks/useAuth'

const REACTIONS = [
  { key: 'heart', emoji: '❤️' },
  { key: 'fist', emoji: '✊' },
  { key: 'star', emoji: '⭐' },
  { key: 'fire', emoji: '🔥' },
]

export default function ReactionBar({ reactions = [], onToggle }) {
  const { user } = useAuth()

  const counts = {}
  const userReacted = new Set()

  reactions.forEach((r) => {
    counts[r.reaction] = (counts[r.reaction] || 0) + 1
    if (r.user_id === user?.id) userReacted.add(r.reaction)
  })

  return (
    <div className="flex gap-1.5">
      {REACTIONS.map(({ key, emoji }) => {
        const count = counts[key] || 0
        const active = userReacted.has(key)

        return (
          <button
            key={key}
            onClick={() => onToggle(key)}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all min-h-[32px] ${
              active
                ? 'bg-gold/15 border border-gold/40'
                : 'bg-white/5 border border-white/10 hover:border-white/30'
            }`}
          >
            <span>{emoji}</span>
            {count > 0 && (
              <span className={active ? 'text-gold font-medium' : 'text-mid-gray'}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
