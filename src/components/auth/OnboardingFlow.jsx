import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'
import { REGIONS } from '../../lib/constants'

export default function OnboardingFlow() {
  const { user, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    display_name: '',
    pronouns: '',
    region: '',
    lab_date: '',
  })

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.display_name.trim() || !form.region) return

    setSaving(true)
    setError('')

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        display_name: form.display_name.trim(),
        pronouns: form.pronouns.trim() || null,
        region: form.region,
        lab_date: form.lab_date || null,
      })
      .eq('id', user.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    await refreshProfile()
    navigate('/contacts')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="display_name" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Display Name *
        </label>
        <input
          id="display_name"
          type="text"
          value={form.display_name}
          onChange={(e) => update('display_name', e.target.value)}
          placeholder="How you'd like to be known"
          required
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      <div>
        <label htmlFor="pronouns" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Pronouns
        </label>
        <input
          id="pronouns"
          type="text"
          value={form.pronouns}
          onChange={(e) => update('pronouns', e.target.value)}
          placeholder="e.g., she/her, they/them"
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      <div>
        <label htmlFor="region" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Region *
        </label>
        <select
          id="region"
          value={form.region}
          onChange={(e) => update('region', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base appearance-none"
        >
          <option value="">Select your region</option>
          {REGIONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="lab_date" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Leadership Lab Date
        </label>
        <input
          id="lab_date"
          type="date"
          value={form.lab_date}
          onChange={(e) => update('lab_date', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      {error && <p className="text-alert-red text-sm">{error}</p>}

      <button
        type="submit"
        disabled={saving || !form.display_name.trim() || !form.region}
        className="w-full bg-gold hover:bg-gold-light text-navy font-bold py-3.5 px-6 rounded-xl text-base transition-colors disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Continue to My Contacts'}
      </button>
    </form>
  )
}
