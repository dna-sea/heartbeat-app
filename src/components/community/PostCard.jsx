import { useAuth } from '../../hooks/useAuth'
import ReactionBar from './ReactionBar'

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const roleBadge = {
  staff: { label: 'Staff', color: 'bg-crimson/20 text-crimson' },
  super_admin: { label: 'Admin', color: 'bg-crimson/20 text-crimson' },
  regional_lead: { label: 'Lead', color: 'bg-teal/20 text-teal' },
}

export default function PostCard({ post, onReaction, onHide, onPin }) {
  const { profile } = useAuth()
  const isStaff = ['staff', 'super_admin', 'regional_lead'].includes(profile?.role)
  const badge = roleBadge[post.author?.role]

  return (
    <div className={`bg-white rounded-xl border p-4 ${
      post.is_pinned ? 'border-gold shadow-sm' : 'border-light-gray'
    }`}>
      {post.is_pinned && (
        <div className="text-xs text-gold font-bold uppercase tracking-wider mb-2">
          📌 Pinned
        </div>
      )}

      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-dark-gray">
            {post.author?.display_name || 'Anonymous'}
          </span>
          {badge && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${badge.color}`}>
              {badge.label}
            </span>
          )}
          <span className="text-xs text-mid-gray">{timeAgo(post.created_at)}</span>
        </div>

        {isStaff && (
          <div className="flex gap-1">
            <button
              onClick={() => onPin(post.id, !post.is_pinned)}
              className="text-xs text-mid-gray hover:text-gold p-1"
              title={post.is_pinned ? 'Unpin' : 'Pin'}
            >
              📌
            </button>
            <button
              onClick={() => onHide(post.id)}
              className="text-xs text-mid-gray hover:text-alert-red p-1"
              title="Hide post"
            >
              🚫
            </button>
          </div>
        )}
      </div>

      <p className="text-sm text-dark-gray whitespace-pre-wrap mb-3 leading-relaxed">
        {post.content}
      </p>

      <ReactionBar
        reactions={post.reactions || []}
        onToggle={(reaction) => onReaction(post.id, reaction)}
      />
    </div>
  )
}
