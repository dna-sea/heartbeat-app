import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'
import { useContacts } from '../hooks/useContacts'
import { useConversations } from '../hooks/useConversations'
import { calculatePoints } from '../lib/points'
import ConversationLogger from '../components/conversations/ConversationLogger'

export default function LogConversation() {
  const { contactId } = useParams()
  const navigate = useNavigate()
  const { contacts, loading: contactsLoading } = useContacts()
  const { logConversation, loading: saving } = useConversations()
  const [result, setResult] = useState(null)

  const handleSubmit = async (formData) => {
    const contact = contacts.find((c) => c.id === formData.contact_id)
    if (!contact) return

    try {
      const { pointsAwarded } = await logConversation(formData, contact)

      // Fire confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E8A020', '#F5C153', '#1D7A6E', '#1B2A4A'],
      })

      // Calculate breakdown for display
      const { breakdown } = calculatePoints(formData, null)
      setResult({ pointsAwarded, breakdown, contactName: contact.first_name })
    } catch (err) {
      console.error('Error logging conversation:', err)
      alert('Something went wrong. Please try again.')
    }
  }

  if (contactsLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-navy border-t-gold" />
      </div>
    )
  }

  if (contacts.length === 0) {
    return (
      <div className="py-12 text-center max-w-md mx-auto">
        <div className="text-4xl mb-3">📋</div>
        <h2 className="font-serif text-xl text-navy mb-2">Add contacts first</h2>
        <p className="text-mid-gray text-sm mb-4">
          You need to add people to your list before logging conversations.
        </p>
        <button
          onClick={() => navigate('/contacts')}
          className="bg-gold text-navy font-bold px-6 py-3 rounded-xl"
        >
          Go to My Contacts
        </button>
      </div>
    )
  }

  // Success screen
  if (result) {
    return (
      <div className="py-8 text-center max-w-md mx-auto">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="font-serif text-2xl text-navy mb-2">Great conversation!</h2>
        <p className="text-mid-gray mb-6">
          With {result.contactName}
        </p>

        <div className="bg-white rounded-2xl border border-light-gray p-5 mb-6">
          <div className="text-3xl font-bold text-gold mb-1">+{result.pointsAwarded}</div>
          <div className="text-xs text-mid-gray uppercase tracking-wider mb-4">Points Earned</div>

          <div className="space-y-2 text-left">
            {result.breakdown.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-dark-gray">{item.reason}</span>
                <span className="text-gold font-bold">+{item.points}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setResult(null)}
            className="flex-1 bg-gold hover:bg-gold-light text-navy font-bold py-3 rounded-xl transition-colors"
          >
            Log Another
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 border border-navy text-navy font-medium py-3 rounded-xl"
          >
            Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="py-4 max-w-md mx-auto">
      <h2 className="font-serif text-xl text-navy mb-4">Log a Conversation</h2>
      <ConversationLogger
        contacts={contacts}
        preselectedContactId={contactId}
        onSubmit={handleSubmit}
        saving={saving}
      />
    </div>
  )
}
