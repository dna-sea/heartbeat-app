import { useNavigate } from 'react-router-dom'

export default function FollowUpReminders({ contacts }) {
  const navigate = useNavigate()
  const followUps = contacts.filter((c) => c.follow_up_planned)

  if (followUps.length === 0) return null

  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">
        Follow-Up Reminders
      </h3>
      <div className="space-y-1.5">
        {followUps.map((contact) => (
          <button
            key={contact.id}
            onClick={() => navigate(`/log/${contact.id}`)}
            className="w-full flex items-center justify-between px-3 py-2.5 bg-white rounded-xl border border-light-gray text-left hover:border-gold transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">🔔</span>
              <span className="text-sm text-dark-gray font-medium">
                {contact.first_name} {contact.last_name || ''}
              </span>
            </div>
            <span className="text-xs text-gold font-medium">Log &rarr;</span>
          </button>
        ))}
      </div>
    </div>
  )
}
