import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { calculatePoints } from '../lib/points'

export function useConversations() {
  const { user, refreshProfile } = useAuth()
  const [loading, setLoading] = useState(false)

  const logConversation = async (conversationData, contact) => {
    setLoading(true)

    try {
      // Fetch previous conversation with same contact for points calc
      const { data: prevConvos } = await supabase
        .from('conversations')
        .select('*')
        .eq('contact_id', conversationData.contact_id)
        .eq('participant_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)

      const previousConversation = prevConvos?.[0] || null
      const { total: pointsAwarded } = calculatePoints(conversationData, previousConversation)

      // Insert conversation
      const { data: newConvo, error: insertError } = await supabase
        .from('conversations')
        .insert({
          ...conversationData,
          participant_id: user.id,
          points_awarded: pointsAwarded,
        })
        .select()
        .single()

      if (insertError) throw insertError

      // Update profile points and conversation count
      const { error: profileError } = await supabase.rpc('increment_profile_stats', {
        user_id: user.id,
        points_to_add: pointsAwarded,
      })

      // Fallback if RPC doesn't exist yet — direct update
      if (profileError) {
        await supabase
          .from('profiles')
          .update({
            points: (await supabase.from('profiles').select('points').eq('id', user.id).single()).data.points + pointsAwarded,
            conversation_count: (await supabase.from('profiles').select('conversation_count').eq('id', user.id).single()).data.conversation_count + 1,
          })
          .eq('id', user.id)
      }

      // Update contact attitude and follow-up
      await supabase
        .from('contacts')
        .update({
          current_attitude: conversationData.contact_attitude_after,
          vote_likelihood: conversationData.vote_likelihood_after === 'didnt_ask'
            ? contact.vote_likelihood
            : conversationData.vote_likelihood_after,
          follow_up_planned: conversationData.follow_up_planned,
        })
        .eq('id', conversationData.contact_id)

      await refreshProfile()
      return { conversation: newConvo, pointsAwarded }
    } finally {
      setLoading(false)
    }
  }

  const fetchConversationsForContact = useCallback(async (contactId) => {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('contact_id', contactId)
      .eq('participant_id', user.id)
      .order('conversation_date', { ascending: false })

    if (error) throw error
    return data || []
  }, [user])

  const getStats = useCallback(async () => {
    if (!user) return null

    const { data: convos } = await supabase
      .from('conversations')
      .select('contact_id, duration')
      .eq('participant_id', user.id)

    if (!convos) return { totalConversations: 0, contactsReached: 0, avgDuration: 'N/A' }

    const uniqueContacts = new Set(convos.map((c) => c.contact_id)).size

    const durationMap = { under_5: 2.5, five_to_10: 7.5, ten_to_20: 15, over_20: 25 }
    const totalMinutes = convos.reduce((sum, c) => sum + (durationMap[c.duration] || 0), 0)
    const avgMinutes = convos.length > 0 ? Math.round(totalMinutes / convos.length) : 0

    return {
      totalConversations: convos.length,
      contactsReached: uniqueContacts,
      avgDuration: convos.length > 0 ? `${avgMinutes} min` : 'N/A',
    }
  }, [user])

  return { logConversation, fetchConversationsForContact, getStats, loading }
}
