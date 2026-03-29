import { useAuth } from '../../hooks/useAuth'
import { useCommunity } from '../../hooks/useCommunity'
import PostCard from './PostCard'
import NewPostForm from './NewPostForm'

export default function CommunityFeed({ channel }) {
  const { profile } = useAuth()
  const { posts, loading, createPost, toggleReaction, hidePost, pinPost } = useCommunity(channel)

  const canPost =
    channel !== 'updates' || ['staff', 'super_admin'].includes(profile?.role)

  return (
    <div>
      {canPost && (
        <NewPostForm channel={channel} onSubmit={createPost} />
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-navy border-t-gold" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-3xl mb-2">
            {channel === 'wins' ? '🎉' : channel === 'coaching' ? '🤝' : '📢'}
          </div>
          <p className="text-mid-gray text-sm">
            {channel === 'wins' && 'No wins shared yet. Be the first to celebrate a breakthrough!'}
            {channel === 'coaching' && "No questions yet. It's okay to ask for help!"}
            {channel === 'updates' && 'No campaign updates yet. Stay tuned!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onReaction={toggleReaction}
              onHide={hidePost}
              onPin={pinPost}
            />
          ))}
        </div>
      )}
    </div>
  )
}
