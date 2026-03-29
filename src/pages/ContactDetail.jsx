import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useContacts } from '../hooks/useContacts'
import { useConversations } from '../hooks/useConversations'
import { RELATIONSHIPS, ATTITUDES } from '../lib/constants'
import AddContactForm from '../components/contacts/AddContactForm'
import ConversationHistory from '../components/conversations/ConversationHistory'

export default function ContactDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { contacts, loading: contactsLoading, updateContact } = useContacts()
  const { fetchConversationsForContact } = useConversations()
  const [conversations, setConversations] = useState([])
  const [loadingConvos, setLoadingConvos] = useState(true)
  const [editing, setEditing] = useState(false)

  const contact = contacts.find((c) => c.id === id)

  useEffect(() => {
    if (!id) return
    setLoadingConvos(true)
    fetchConversationsForContact(id)
      .then(setConversations)
      .catch(console.error)
      .finally(() => setLoadingConvos(false))
  }, [id, fetchConversationsForContact])

  if (contactsLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-navy border-t-gold" />
      </div>
    )
  }

  if (!contact) {
    return (
      <div className="py-12 text-center">
        <p className="text-mid-gray">Contact not found.</p>
      </div>
    )
  }

  const rel = RELATIONSHIPS.find((r) => r.value === contact.relationship)
  const attitude = ATTITUDES.find((a) => a.value === contact.current_attitude)

  if (editing) {
    return (
      <div className="py-4 max-w-md mx-auto">
        <h2 className="font-serif text-xl text-navy mb-4">Edit Contact</h2>
        <AddContactForm
          initialData={contact}
          onSubmit={async (data) => {
            await updateContact(id, data)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    )
  }

  return (
    <div className="py-4 max-w-md mx-auto">
      <div className="bg-white rounded-2xl border border-light-gray p-4 mb-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="font-serif text-xl text-navy">
              {contact.first_name} {contact.last_name || ''}
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-navy/5 text-navy/70">
              {rel?.label}
            </span>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="text-sm text-gold font-medium"
          >
            Edit
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          {contact.city && (
            <div>
              <div className="text-xs text-mid-gray uppercase tracking-wider">City</div>
              <div className="text-dark-gray">{contact.city}</div>
            </div>
          )}
          {contact.phone && (
            <div>
              <div className="text-xs text-mid-gray uppercase tracking-wider">Phone</div>
              <div className="text-dark-gray">{contact.phone}</div>
            </div>
          )}
          {attitude && (
            <div>
              <div className="text-xs text-mid-gray uppercase tracking-wider">Attitude</div>
              <div className="text-dark-gray">{attitude.emoji} {attitude.label}</div>
            </div>
          )}
          {contact.vote_likelihood && contact.vote_likelihood !== 'unknown' && (
            <div>
              <div className="text-xs text-mid-gray uppercase tracking-wider">Would Vote NO</div>
              <div className="text-dark-gray capitalize">{contact.vote_likelihood}</div>
            </div>
          )}
        </div>

        {contact.notes && (
          <div className="mt-3 pt-3 border-t border-light-gray">
            <div className="text-xs text-mid-gray uppercase tracking-wider mb-1">Notes</div>
            <p className="text-sm text-dark-gray">{contact.notes}</p>
          </div>
        )}
      </div>

      <button
        onClick={() => navigate(`/log/${contact.id}`)}
        className="w-full bg-gold hover:bg-gold-light text-navy font-bold py-3.5 rounded-xl text-base transition-colors mb-4"
      >
        Log a Conversation with {contact.first_name}
      </button>

      <div>
        <h3 className="font-serif text-lg text-navy mb-3">
          Conversation History ({conversations.length})
        </h3>
        <ConversationHistory conversations={conversations} loading={loadingConvos} />
      </div>
    </div>
  )
}
