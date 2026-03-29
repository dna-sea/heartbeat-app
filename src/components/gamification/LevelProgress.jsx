import { getLevelForPoints, getNextLevel } from '../../lib/constants'

export default function LevelProgress({ points }) {
  const currentLevel = getLevelForPoints(points)
  const nextLevel = getNextLevel(points)

  if (!nextLevel) {
    return (
      <div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full bg-gold rounded-full w-full" />
        </div>
        <div className="text-xs text-gold mt-1 text-center">Max level reached! 🔥</div>
      </div>
    )
  }

  const progressInLevel = points - currentLevel.threshold
  const levelRange = nextLevel.threshold - currentLevel.threshold
  const percent = Math.min(100, Math.round((progressInLevel / levelRange) * 100))

  return (
    <div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gold rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs mt-1">
        <span className="text-white/40">{points} pts</span>
        <span className="text-white/40">{nextLevel.threshold} pts to {nextLevel.title}</span>
      </div>
    </div>
  )
}
