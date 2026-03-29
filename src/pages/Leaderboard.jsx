import { useLeaderboard } from '../hooks/useLeaderboard'
import Leaderboard from '../components/gamification/Leaderboard'

export default function LeaderboardPage() {
  const { leaderboard, loading } = useLeaderboard()

  return (
    <div className="py-4 max-w-md mx-auto">
      <div className="mb-4">
        <h2 className="font-serif text-xl text-navy">Leaderboard</h2>
        <p className="text-xs text-mid-gray">Top 20 statewide</p>
      </div>
      <Leaderboard entries={leaderboard} loading={loading} />
    </div>
  )
}
