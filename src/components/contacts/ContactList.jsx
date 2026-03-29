import { useNavigate } from 'react-router-dom'
import { RELATIONSHIPS } from '../../lib/constants'

function attitudeColor(attitude) {
  if (!attitude) return 'bg-light-gray'
  if (attitude <= 2) return 'bg-alert-red'
  if (attitude === 3) return 'bg-gold'
  return 'bg-teal'
}

export default function ContactList({ contacts, loading }) {
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-navy border-t-gold" />
      </div>
    )
  }

  if (contacts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">📋</div>
        <h3 className="font-serif text-lg text-navy mb-1">Your List of 10</h3>
        <p className="text-mid-gray text-sm">
          Add the people from your Leadership Lab worksheet.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {contacts.map((contact) => {
        const rel = RELATIONSHIPS.find((r) => r.value === contact.relationship)
        return (
          <button
            key={contact.id}
            onClick={() => navigate(`/contacts/${contact.id}`)}
            className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border border-light-gray hover:border-gold transition-colors text-left"
          >
            <div className={`w-3 h-3 rounded-full shrink-0 ${attitudeColor(contact.current_attitude)}`} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-dark-gray truncate">
                {contact.first_name} {contact.last_name || ''}
              </div>
              {contact.city && (
                <div className="text-xs text-mid-gray">{contact.city}</div>
              )}
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-navy/5 text-navy/70 shrink-0">
              {rel?.label || contact.relationship}
            </span>
            {contact.follow_up_planned && (
              <span className="text-xs" title="Follow-up planned">🔔</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
