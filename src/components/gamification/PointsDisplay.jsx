import { getLevelForPoints } from '../../lib/constants'
import LevelProgress from './LevelProgress'

export default function PointsDisplay({ points }) {
  const level = getLevelForPoints(points)

  return (
    <div className="bg-navy rounded-2xl p-4 text-white">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{level.badge}</span>
          <div>
            <div className="text-xs text-gold uppercase tracking-wider font-bold">Level {level.level}</div>
            <div className="text-sm font-medium">{level.title}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-gold">{points}</div>
          <div className="text-xs text-white/60">points</div>
        </div>
      </div>
      <LevelProgress points={points} />
    </div>
  )
}
