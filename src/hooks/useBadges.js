import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useBadges() {
  const { user } = useAuth()
  const [allBadges, setAllBadges] = useState([])
  const [userBadges, setUserBadges] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchBadges = useCallback(async () => {
    if (!user) return
    setLoading(true)

    const [badgesRes, userBadgesRes] = await Promise.all([
      supabase.from('badges').select('*').order('created_at'),
      supabase.from('user_badges').select('*, badge:badges(*)').eq('user_id', user.id),
    ])

    setAllBadges(badgesRes.data || [])
    setUserBadges(userBadgesRes.data || [])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchBadges()
  }, [fetchBadges])

  const checkAndAwardBadges = async (profile, stats) => {
    if (!user || !allBadges.length) return []

    const earnedIds = new Set(userBadges.map((ub) => ub.badge_id))
    const newBadges = []

    for (const badge of allBadges) {
      if (earnedIds.has(badge.id)) continue

      let earned = false

      // Points-based badges
      if (badge.points_required && profile.points >= badge.points_required) {
        earned = true
      }

      // Condition-based badges
      if (badge.condition_key) {
        switch (badge.condition_key) {
          case 'conversations_gte_1':
            earned = (stats.totalConversations || 0) >= 1
            break
          case 'attitude_improved_gte_5':
            earned = (stats.attitudeImproved || 0) >= 5
            break
          case 'followups_same_contact_gte_3':
            earned = (stats.maxFollowupsWithContact || 0) >= 3
            break
          case 'detailed_worked_gte_10':
            earned = (stats.detailedWhatWorked || 0) >= 10
            break
          case 'coaching_posts_gte_3':
            earned = (stats.coachingPosts || 0) >= 3
            break
          case 'all_contacts_conversed':
            earned = stats.allContactsConversed === true
            break
        }
      }

      if (earned) {
        const { error } = await supabase
          .from('user_badges')
          .insert({ user_id: user.id, badge_id: badge.id })

        if (!error) {
          newBadges.push(badge)
        }
      }
    }

    if (newBadges.length > 0) {
      await fetchBadges()
    }

    return newBadges
  }

  const earnedBadgeIds = new Set(userBadges.map((ub) => ub.badge_id))

  return {
    allBadges,
    userBadges,
    earnedBadgeIds,
    loading,
    checkAndAwardBadges,
    refreshBadges: fetchBadges,
  }
}
