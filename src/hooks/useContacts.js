import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useContacts() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchContacts = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const { data, error: fetchError } = await supabase
      .from('contacts')
      .select('*')
      .eq('participant_id', user.id)
      .order('created_at', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setContacts(data || [])
      setError(null)
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchContacts()
  }, [fetchContacts])

  const addContact = async (contactData) => {
    const { data, error: insertError } = await supabase
      .from('contacts')
      .insert({
        ...contactData,
        participant_id: user.id,
        current_attitude: contactData.initial_attitude || null,
        vote_likelihood: 'unknown',
      })
      .select()
      .single()

    if (insertError) throw insertError
    setContacts((prev) => [...prev, data])
    return data
  }

  const updateContact = async (id, updates) => {
    const { data, error: updateError } = await supabase
      .from('contacts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError
    setContacts((prev) => prev.map((c) => (c.id === id ? data : c)))
    return data
  }

  const getContact = (id) => contacts.find((c) => c.id === id)

  return {
    contacts,
    loading,
    error,
    addContact,
    updateContact,
    getContact,
    refreshContacts: fetchContacts,
  }
}
