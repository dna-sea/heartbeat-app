import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, points, level, conversation_count, region')
      .not('display_name', 'is', null)
      .order('points', { ascending: false })
      .limit(20)

    if (error) {
      console.error('Leaderboard error:', error)
    } else {
      setLeaderboard(data || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  return { leaderboard, loading, refreshLeaderboard: fetchLeaderboard }
}
