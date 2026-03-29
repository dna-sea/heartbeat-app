import { useState } from 'react'
import {
  DURATIONS,
  RATINGS,
  PHASES,
  KEY_MESSAGES,
  DEFLECTIONS,
  ATTITUDES,
  VOTE_LIKELIHOODS,
} from '../../lib/constants'

function PillSelect({ options, value, onChange, columns = 4 }) {
  return (
    <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`min-h-[44px] px-2 py-2 rounded-xl text-sm font-medium text-center transition-all ${
            value === opt.value
              ? 'bg-gold text-navy ring-2 ring-gold shadow-sm scale-[1.02]'
              : 'bg-white border border-light-gray text-dark-gray active:scale-95'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function EmojiScale({ options, value, onChange }) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 flex flex-col items-center py-2.5 rounded-xl min-h-[56px] transition-all ${
            value === opt.value
              ? 'bg-gold/10 ring-2 ring-gold scale-105'
              : 'bg-white border border-light-gray'
          }`}
        >
          <span className="text-2xl">{opt.emoji}</span>
          <span className="text-[10px] text-mid-gray mt-0.5 leading-tight">{opt.label}</span>
        </button>
      ))}
    </div>
  )
}

function CheckboxGroup({ options, selected, onChange }) {
  const toggle = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => toggle(opt.value)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl min-h-[44px] text-left transition-all ${
            selected.includes(opt.value)
              ? 'bg-gold/10 border-2 border-gold'
              : 'bg-white border border-light-gray'
          }`}
        >
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
            selected.includes(opt.value) ? 'bg-gold border-gold' : 'border-light-gray'
          }`}>
            {selected.includes(opt.value) && (
              <svg className="w-3 h-3 text-navy" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-sm text-dark-gray">{opt.label}</span>
        </button>
      ))}
    </div>
  )
}

function PhaseSelect({ value, onChange }) {
  return (
    <div className="space-y-2">
      {PHASES.map((phase) => (
        <button
          key={phase.value}
          type="button"
          onClick={() => onChange(phase.value)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl min-h-[44px] text-left transition-all ${
            value === phase.value
              ? 'bg-gold/10 border-2 border-gold'
              : 'bg-white border border-light-gray'
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
            value === phase.value ? 'bg-gold text-navy' : 'bg-navy/5 text-navy/60'
          }`}>
            {phase.value}
          </div>
          <span className="text-sm text-dark-gray">{phase.label}</span>
        </button>
      ))}
    </div>
  )
}

export default function ConversationLogger({ contacts, preselectedContactId, onSubmit, saving }) {
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    contact_id: preselectedContactId || '',
    conversation_date: today,
    duration: '',
    rating: null,
    phase_reached: null,
    messages_used: [],
    deflections_encountered: [],
    deflection_other: '',
    contact_attitude_after: null,
    vote_likelihood_after: '',
    what_worked: '',
    what_was_hard: '',
    follow_up_planned: false,
  })

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const isValid =
    form.contact_id &&
    form.duration &&
    form.rating &&
    form.phase_reached &&
    form.contact_attitude_after &&
    form.vote_likelihood_after

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValid) return
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Who */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          Who did you talk to?
        </label>
        <select
          value={form.contact_id}
          onChange={(e) => update('contact_id', e.target.value)}
          required
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base appearance-none"
        >
          <option value="">Select a contact...</option>
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.first_name} {c.last_name || ''}
            </option>
          ))}
        </select>
      </section>

      {/* When */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          When?
        </label>
        <input
          type="date"
          value={form.conversation_date}
          onChange={(e) => update('conversation_date', e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
        />
      </section>

      {/* Duration */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          How long?
        </label>
        <PillSelect
          options={DURATIONS}
          value={form.duration}
          onChange={(v) => update('duration', v)}
          columns={4}
        />
      </section>

      {/* Rating */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          How did it go?
        </label>
        <EmojiScale
          options={RATINGS}
          value={form.rating}
          onChange={(v) => update('rating', v)}
        />
      </section>

      {/* Phase */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          What phase did you reach?
        </label>
        <PhaseSelect
          value={form.phase_reached}
          onChange={(v) => update('phase_reached', v)}
        />
      </section>

      {/* Key Messages */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          Which key messages did you use?
        </label>
        <CheckboxGroup
          options={KEY_MESSAGES}
          selected={form.messages_used}
          onChange={(v) => update('messages_used', v)}
        />
      </section>

      {/* Deflections */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          Did you encounter a deflection?
        </label>
        <CheckboxGroup
          options={DEFLECTIONS}
          selected={form.deflections_encountered}
          onChange={(v) => update('deflections_encountered', v)}
        />
        {form.deflections_encountered.includes('other') && (
          <input
            type="text"
            value={form.deflection_other}
            onChange={(e) => update('deflection_other', e.target.value)}
            placeholder="Describe the new objection..."
            className="w-full mt-2 px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base"
          />
        )}
      </section>

      {/* Attitude After */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          Their current attitude?
        </label>
        <EmojiScale
          options={ATTITUDES}
          value={form.contact_attitude_after}
          onChange={(v) => update('contact_attitude_after', v)}
        />
      </section>

      {/* Vote Likelihood */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          Would they vote NO?
        </label>
        <PillSelect
          options={VOTE_LIKELIHOODS}
          value={form.vote_likelihood_after}
          onChange={(v) => update('vote_likelihood_after', v)}
          columns={4}
        />
      </section>

      {/* What Worked */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          What worked? <span className="normal-case text-mid-gray font-normal">(optional)</span>
        </label>
        <textarea
          value={form.what_worked}
          onChange={(e) => update('what_worked', e.target.value)}
          rows={3}
          placeholder="Share what resonated — this helps the whole campaign learn..."
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base resize-none"
        />
        {form.what_worked.length > 0 && form.what_worked.length < 50 && (
          <p className="text-xs text-mid-gray mt-1">
            {50 - form.what_worked.length} more chars for bonus points!
          </p>
        )}
      </section>

      {/* What Was Hard */}
      <section>
        <label className="block text-xs font-bold uppercase tracking-wider text-gold mb-2">
          What was hard? <span className="normal-case text-mid-gray font-normal">(optional)</span>
        </label>
        <textarea
          value={form.what_was_hard}
          onChange={(e) => update('what_was_hard', e.target.value)}
          rows={2}
          placeholder="Any challenges or new objections..."
          className="w-full px-4 py-3 rounded-xl border border-light-gray bg-white text-dark-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold text-base resize-none"
        />
      </section>

      {/* Follow Up */}
      <section>
        <button
          type="button"
          onClick={() => update('follow_up_planned', !form.follow_up_planned)}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl min-h-[44px] transition-all ${
            form.follow_up_planned
              ? 'bg-teal/10 border-2 border-teal'
              : 'bg-white border border-light-gray'
          }`}
        >
          <span className="text-sm text-dark-gray">Plan to talk to them again?</span>
          <div className={`w-12 h-7 rounded-full transition-colors relative ${
            form.follow_up_planned ? 'bg-teal' : 'bg-light-gray'
          }`}>
            <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
              form.follow_up_planned ? 'translate-x-5' : 'translate-x-0.5'
            }`} />
          </div>
        </button>
      </section>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isValid || saving}
        className="w-full bg-gold hover:bg-gold-light text-navy font-bold py-4 rounded-xl text-lg transition-colors disabled:opacity-50 shadow-lg"
      >
        {saving ? 'Logging...' : 'Log This Conversation ✨'}
      </button>
    </form>
  )
}
