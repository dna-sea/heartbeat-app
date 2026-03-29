import { useState } from 'react'
import { detectPII } from '../../hooks/useCommunity'

const CHANNEL_PROMPTS = {
  wins: "Share a win! What moment in a conversation made the difference?",
  coaching: "Ask for help — what objection stumped you? What would you handle differently?",
  updates: "Share a campaign update, new messaging guidance, or shout-out.",
}

export default function NewPostForm({ channel, onSubmit }) {
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [piiWarning, setPiiWarning] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return

    if (detectPII(content)) {
      setPiiWarning(true)
      return
    }

    setPosting(true)
    setError('')

    try {
      await onSubmit(content.trim())
      setContent('')
      setPiiWarning(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setPosting(false)
    }
  }

  const handlePostAnyway = async () => {
    setPiiWarning(false)
    setPosting(true)
    setError('')

    try {
      await onSubmit(content.trim())
      setContent('')
    } catch (err) {
      setError(err.message)
    } finally {
      setPosting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-light-gray p-3 mb-4">
      <textarea
        value={content}
        onChange={(e) => { setContent(e.target.value); setPiiWarning(false) }}
        placeholder={CHANNEL_PROMPTS[channel]}
        rows={3}
        className="w-full px-3 py-2 rounded-lg border border-light-gray text-sm text-dark-gray placeholder-mid-gray focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold resize-none"
      />

      {piiWarning && (
        <div className="mt-2 p-2 bg-gold-pale rounded-lg">
          <p className="text-xs text-dark-gray mb-2">
            ⚠️ Your post may contain personal information (phone number or email).
            Please remove it to protect your contacts' privacy.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPiiWarning(false)}
              className="text-xs text-navy font-medium px-3 py-1 rounded bg-white border border-light-gray"
            >
              Edit Post
            </button>
            <button
              type="button"
              onClick={handlePostAnyway}
              className="text-xs text-mid-gray px-3 py-1 rounded"
            >
              Post anyway
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-alert-red text-xs">{error}</p>}

      <div className="flex justify-end mt-2">
        <button
          type="submit"
          disabled={posting || !content.trim()}
          className="bg-gold hover:bg-gold-light text-navy font-bold px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {posting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  )
}
