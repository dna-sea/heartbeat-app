import { useState } from 'react'
import { RELATIONSHIPS, ATTITUDES } from '../../lib/constants'

export default function AddContactForm({ onSubmit, onCancel, initialData = null }) {
  const [form, setForm] = useState({
    first_name: initialData?.first_name || '',
    last_name: initialData?.last_name || '',
    relationship: initialData?.relationship || '',
    phone: initialData?.phone || '',
    city: initialData?.city || '',
    zip_code: initialData?.zip_code || '',
    initial_attitude: initialData?.initial_attitude || null,
    notes: initialData?.notes || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.first_name.trim() || !form.relationship) return

    setSaving(true)
    setError('')

    try {
      await onSubmit({
        ...form,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim() || null,
        phone: form.phone.trim() || null,
        city: form.city.trim() || null,
        zip_code: form.zip_code.trim() || null,
        initial_attitude: form.initial_attitude,
        notes: form.notes.trim() || null,
      })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          First Name *
        </label>
        <input
          type="text"
          value={form.first_name}
          onChange={(e) => update('first_name', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Last Name
        </label>
        <input
          type="text"
          value={form.last_name}
          onChange={(e) => update('last_name', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Relationship *
        </label>
        <select
          value={form.relationship}
          onChange={(e) => update('relationship', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base appearance-none"
        >
          <option value="">Select...</option>
          {RELATIONSHIPS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
            City
          </label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
            Zip Code
          </label>
          <input
            type="text"
            value={form.zip_code}
            onChange={(e) => update('zip_code', e.target.value)}
            inputMode="numeric"
            className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Phone
        </label>
        <input
          type="tel"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
          placeholder="Optional"
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Their Current Attitude
        </label>
        <div className="flex gap-2">
          {ATTITUDES.map((a) => (
            <button
              key={a.value}
              type="button"
              onClick={() => update('initial_attitude', a.value)}
              className={`flex-1 py-2.5 rounded-xl text-center transition-all min-h-[44px] ${
                form.initial_attitude === a.value
                  ? 'bg-gold text-navy ring-2 ring-gold scale-105'
                  : 'bg-white border border-light-gray text-mid-gray'
              }`}
            >
              <div className="text-lg">{a.emoji}</div>
              <div className="text-[10px] leading-tight mt-0.5">{a.label.split('-')[0]}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
          Notes
        </label>
        <textarea
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          rows={2}
          placeholder="Anything to remember about this person..."
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base resize-none"
        />
      </div>

      {error && <p className="text-alert-red text-sm">{error}</p>}

      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-light-gray text-mid-gray font-medium"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving || !form.first_name.trim() || !form.relationship}
          className="flex-1 bg-gold hover:bg-gold-light text-navy font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : initialData ? 'Update Contact' : 'Add Contact'}
        </button>
      </div>
    </form>
  )
}
