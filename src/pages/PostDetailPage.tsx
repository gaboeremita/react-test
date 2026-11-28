import { useNavigate, useParams } from 'react-router'

import { Button } from 'primereact/button'
import { Card } from 'primereact/card'

import PostAuthorName from '../components/Posts/PostAuthorName'
import PostDetailRow from '../components/Posts/PostDetailRow'
import PostDetailsSkeleton from '../components/Posts/PostDetailsSkeleton'
import PostReactionCounts from '../components/Posts/PostReactionCounts'
import PostTagList from '../components/Posts/PostTagList'
import { useConfirmPostDeletion } from '../hooks/useConfirmPostDeletion'
import { usePostDetails } from '../hooks/usePostDetails'
import { getEditPostPath, PATHS } from '../routes/paths'

const POST_DETAILS_CARD_CLASS_NAME = 'max-w-50rem'

export default function PostDetailPage() {
  const { postId: postIdText = '' } = useParams()
  const navigate = useNavigate()
  const { postId, post, leavePost } = usePostDetails(postIdText)
  const confirmPostDeletion = useConfirmPostDeletion()

  const returnToPosts = () => navigate(PATHS.posts)

  const leaveAfterDeletion = () => {
    leavePost()
    returnToPosts()
  }

  if (!post) {
    return <PostDetailsSkeleton className={POST_DETAILS_CARD_CLASS_NAME} />
  }

  return (
    <Card title={post.title} className={POST_DETAILS_CARD_CLASS_NAME}>
      <dl className="flex flex-column gap-2 mt-0 mb-4">
        <PostDetailRow label="Autor">
          <PostAuthorName userId={post.userId} />
        </PostDetailRow>
        <PostDetailRow label="Tags">
          <PostTagList tags={post.tags} />
        </PostDetailRow>
        <PostDetailRow label="Reacciones">
          <PostReactionCounts reactions={post.reactions} />
        </PostDetailRow>
        <PostDetailRow label="Vistas">{post.views}</PostDetailRow>
      </dl>

      <p className="line-height-3 mt-0" style={{ whiteSpace: 'pre-line' }}>
        {post.body}
      </p>

      <div className="flex flex-wrap justify-content-between gap-2 mt-4">
        <Button
          label="Volver a publicaciones"
          icon="pi pi-arrow-left"
          text
          onClick={returnToPosts}
        />
        <div className="flex gap-2">
          <Button
            label="Editar"
            icon="pi pi-pencil"
            outlined
            onClick={() => navigate(getEditPostPath(postId))}
          />
          <Button
            label="Eliminar"
            icon="pi pi-trash"
            severity="danger"
            outlined
            onClick={() => confirmPostDeletion(post, leaveAfterDeletion)}
          />
        </div>
      </div>
    </Card>
  )
}
