import type { PostReactions } from '../../types/post'

interface PostReactionCountsProps {
  reactions: PostReactions
}

export default function PostReactionCounts({
  reactions,
}: PostReactionCountsProps) {
  return (
    <div className="flex gap-3 white-space-nowrap">
      <span aria-label={`${reactions.likes} me gusta`}>
        <i className="pi pi-thumbs-up mr-1" aria-hidden="true" />
        {reactions.likes}
      </span>
      <span aria-label={`${reactions.dislikes} no me gusta`}>
        <i className="pi pi-thumbs-down mr-1" aria-hidden="true" />
        {reactions.dislikes}
      </span>
    </div>
  )
}
