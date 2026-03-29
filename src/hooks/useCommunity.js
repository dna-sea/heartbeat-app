import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const PII_PATTERNS = [
  /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/,       // phone numbers
  /\b[\w.-]+@[\w.-]+\.\w+\b/,             // email addresses
]

export function detectPII(text) {
  return PII_PATTERNS.some((pattern) => pattern.test(text))
}

export function useCommunity(channel) {
  const { user, profile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('community_posts')
      .select(`
        *,
        author:profiles!author_id(id, display_name, pronouns, role, region),
        reactions:community_reactions(id, user_id, reaction)
      `)
      .eq('channel', channel)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Error fetching posts:', error)
    } else {
      setPosts(data || [])
    }
    setLoading(false)
  }, [channel])

  // Realtime subscription
  useEffect(() => {
    fetchPosts()

    const subscription = supabase
      .channel(`community_${channel}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_posts',
          filter: `channel=eq.${channel}`,
        },
        () => {
          fetchPosts()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [channel, fetchPosts])

  const createPost = async (content) => {
    if (!user) throw new Error('Not authenticated')

    // Staff-only check for updates channel
    if (channel === 'updates' && !['staff', 'super_admin'].includes(profile?.role)) {
      throw new Error('Only staff can post in Campaign Updates')
    }

    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        author_id: user.id,
        channel,
        content,
      })
      .select(`
        *,
        author:profiles!author_id(id, display_name, pronouns, role, region),
        reactions:community_reactions(id, user_id, reaction)
      `)
      .single()

    if (error) throw error
    setPosts((prev) => [data, ...prev])
    return data
  }

  const toggleReaction = async (postId, reaction) => {
    if (!user) return

    const post = posts.find((p) => p.id === postId)
    const existing = post?.reactions?.find(
      (r) => r.user_id === user.id && r.reaction === reaction
    )

    if (existing) {
      await supabase.from('community_reactions').delete().eq('id', existing.id)
    } else {
      await supabase.from('community_reactions').insert({
        post_id: postId,
        user_id: user.id,
        reaction,
      })
    }

    fetchPosts()
  }

  const hidePost = async (postId) => {
    if (!['staff', 'super_admin', 'regional_lead'].includes(profile?.role)) return

    await supabase
      .from('community_posts')
      .update({ is_hidden: true, hidden_by: user.id })
      .eq('id', postId)

    fetchPosts()
  }

  const pinPost = async (postId, pinned) => {
    if (!['staff', 'super_admin'].includes(profile?.role)) return

    await supabase
      .from('community_posts')
      .update({ is_pinned: pinned })
      .eq('id', postId)

    fetchPosts()
  }

  return {
    posts,
    loading,
    createPost,
    toggleReaction,
    hidePost,
    pinPost,
    refreshPosts: fetchPosts,
  }
}
