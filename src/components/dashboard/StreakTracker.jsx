export default function StreakTracker({ streak }) {
  if (!streak || streak === 0) return null

  return (
    <div className="flex items-center gap-2 bg-gold/10 rounded-xl px-3 py-2">
      <span className="text-xl">🔥</span>
      <div>
        <div className="text-sm font-bold text-navy">{streak}-week streak!</div>
        <div className="text-xs text-mid-gray">Keep those conversations going</div>
      </div>
    </div>
  )
}
