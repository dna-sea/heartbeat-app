import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { REGIONS } from '../lib/constants'
import { getLevelForPoints } from '../lib/constants'

export default function Profile() {
  const { profile, user, signOut, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    display_name: profile?.display_name || '',
    pronouns: profile?.pronouns || '',
    region: profile?.region || '',
  })
  const [saving, setSaving] = useState(false)

  const level = getLevelForPoints(profile?.points || 0)
  const region = REGIONS.find((r) => r.value === profile?.region)

  const handleSave = async () => {
    setSaving(true)
    await supabase
      .from('profiles')
      .update({
        display_name: form.display_name.trim(),
        pronouns: form.pronouns.trim() || null,
        region: form.region,
      })
      .eq('id', user.id)

    await refreshProfile()
    setSaving(false)
    setEditing(false)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="py-4 max-w-md mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-light-gray p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-navy flex items-center justify-center text-2xl">
            {level.badge}
          </div>
          <div>
            <h2 className="font-serif text-xl text-navy">{profile?.display_name}</h2>
            {profile?.pronouns && (
              <span className="text-sm text-mid-gray">{profile.pronouns}</span>
            )}
            <div className="text-xs text-gold font-bold uppercase tracking-wider mt-0.5">
              Level {level.level} &middot; {level.title}
            </div>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              value={form.display_name}
              onChange={(e) => setForm((p) => ({ ...p, display_name: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
              placeholder="Display name"
            />
            <input
              type="text"
              value={form.pronouns}
              onChange={(e) => setForm((p) => ({ ...p, pronouns: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
              placeholder="Pronouns"
            />
            <select
              value={form.region}
              onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold appearance-none"
            >
              {REGIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 py-2 rounded-xl border border-light-gray text-mid-gray"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2 rounded-xl bg-gold text-navy font-bold"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-mid-gray">Region</span>
              <span className="text-dark-gray">{region?.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mid-gray">Points</span>
              <span className="text-dark-gray font-bold">{profile?.points || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mid-gray">Conversations</span>
              <span className="text-dark-gray">{profile?.conversation_count || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mid-gray">Streak</span>
              <span className="text-dark-gray">{profile?.streak_current || 0} weeks 🔥</span>
            </div>
            <button
              onClick={() => setEditing(true)}
              className="w-full mt-3 py-2 rounded-xl border border-light-gray text-mid-gray hover:border-gold transition-colors"
            >
              Edit Profile
            </button>
          </div>
        )}
      </div>

      <button
        onClick={() => navigate('/leaderboard')}
        className="w-full flex items-center justify-between bg-white rounded-xl border border-light-gray p-3 hover:border-gold transition-colors"
      >
        <span className="text-sm text-dark-gray">🏆 Leaderboard</span>
        <span className="text-xs text-gold">&rarr;</span>
      </button>

      <button
        onClick={handleSignOut}
        className="w-full py-3 rounded-xl border border-alert-red/30 text-alert-red text-sm hover:bg-alert-red/5 transition-colors"
      >
        Sign Out
      </button>
    </div>
  )
}
