import { useState } from 'react'
import { useContacts } from '../hooks/useContacts'
import ContactList from '../components/contacts/ContactList'
import AddContactForm from '../components/contacts/AddContactForm'

export default function MyContacts() {
  const { contacts, loading, addContact } = useContacts()
  const [showForm, setShowForm] = useState(false)

  const handleAdd = async (data) => {
    await addContact(data)
    setShowForm(false)
  }

  return (
    <div className="py-4 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-serif text-xl text-navy">My Contacts</h2>
          <p className="text-xs text-mid-gray">{contacts.length}/10 on your list</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-gold hover:bg-gold-light text-navy font-bold px-4 py-2 rounded-xl text-sm transition-colors"
          >
            + Add
          </button>
        )}
      </div>

      {showForm && (
        <div className="mb-4 bg-white rounded-2xl border border-light-gray p-4">
          <h3 className="font-serif text-lg text-navy mb-3">Add a Contact</h3>
          <AddContactForm
            onSubmit={handleAdd}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <ContactList contacts={contacts} loading={loading} />
    </div>
  )
}
