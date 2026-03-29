import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useContacts } from '../../hooks/useContacts'
import { useConversations } from '../../hooks/useConversations'
import StatsRow from './StatsRow'
import StreakTracker from './StreakTracker'
import FollowUpReminders from './FollowUpReminders'
import PointsDisplay from '../gamification/PointsDisplay'

export default function MyHeartbeat() {
  const { profile } = useAuth()
  const { contacts } = useContacts()
  const { getStats } = useConversations()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getStats().then(setStats).catch(console.error)
  }, [getStats])

  return (
    <div className="py-4 max-w-md mx-auto space-y-4">
      {/* Greeting */}
      <div>
        <h2 className="font-serif text-2xl text-navy">
          Hey{profile?.display_name ? `, ${profile.display_name}` : ''} 👋
        </h2>
        <p className="text-mid-gray text-sm">Every conversation matters.</p>
      </div>

      {/* Points & Level */}
      <PointsDisplay points={profile?.points || 0} />

      {/* Stats */}
      <StatsRow stats={stats} />

      {/* Streak */}
      <StreakTracker streak={profile?.streak_current} />

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('/log')}
          className="bg-gold hover:bg-gold-light text-navy font-bold py-4 rounded-xl text-sm transition-colors shadow-sm"
        >
          📝 Log a Conversation
        </button>
        <button
          onClick={() => navigate('/contacts')}
          className="bg-white border border-light-gray hover:border-gold text-dark-gray font-medium py-4 rounded-xl text-sm transition-colors"
        >
          👥 My Contacts
        </button>
      </div>

      {/* Follow-up Reminders */}
      <FollowUpReminders contacts={contacts} />

      {/* Leaderboard peek */}
      <button
        onClick={() => navigate('/leaderboard')}
        className="w-full flex items-center justify-between bg-white rounded-xl border border-light-gray p-3 hover:border-gold transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🏆</span>
          <span className="text-sm font-medium text-dark-gray">View Leaderboard</span>
        </div>
        <span className="text-xs text-gold font-medium">&rarr;</span>
      </button>
    </div>
  )
}
