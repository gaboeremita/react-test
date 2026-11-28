import { useNavigate, useParams } from 'react-router'

import { Card } from 'primereact/card'
import { ProgressSpinner } from 'primereact/progressspinner'

import PostForm from '../components/Posts/PostForm'
import { usePostDetails } from '../hooks/usePostDetails'
import { PATHS } from '../routes/paths'
import {
  useCreatePostMutation,
  useUpdatePostMutation,
} from '../services/postsApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectUser } from '../store/slices/authSlice'
import { updateCreatedPost } from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type { PostFormValues } from '../types/post'

const POST_FORM_CARD_CLASS_NAME = 'max-w-50rem'

function toPostFormValues({ title, body, tags }: PostFormValues) {
  return { title, body, tags }
}

function useFinishPostForm() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const returnToPosts = () => navigate(PATHS.posts)

  const finishWithSuccess = (summary: string) => {
    dispatch(showToast({ severity: 'success', summary }))
    returnToPosts()
  }

  return { returnToPosts, finishWithSuccess }
}

function CreatePostForm() {
  const user = useAppSelector(selectUser)
  const [createPost] = useCreatePostMutation()
  const { returnToPosts } = useFinishPostForm()

  const handleSubmit = (postFormValues: PostFormValues) => {
    if (!user) return

    void createPost({ ...postFormValues, userId: user.id })
    returnToPosts()
  }

  return (
    <Card title="Nueva publicación" className={POST_FORM_CARD_CLASS_NAME}>
      <PostForm onSubmit={handleSubmit} onCancel={returnToPosts} />
    </Card>
  )
}

function EditPostForm({ postIdText }: { postIdText: string }) {
  const dispatch = useAppDispatch()
  const { postId, post, isCreatedPost } = usePostDetails(postIdText)
  const [updatePost] = useUpdatePostMutation()
  const { returnToPosts, finishWithSuccess } = useFinishPostForm()

  const handleSubmit = (postFormValues: PostFormValues) => {
    if (isCreatedPost) {
      dispatch(updateCreatedPost({ postId, values: postFormValues }))
      finishWithSuccess('Publicación actualizada.')
      return
    }

    void updatePost({ postId, values: postFormValues })
    returnToPosts()
  }

  const initialValues = post && toPostFormValues(post)

  return (
    <Card title="Editar publicación" className={POST_FORM_CARD_CLASS_NAME}>
      {initialValues ? (
        <PostForm
          initialValues={initialValues}
          onSubmit={handleSubmit}
          onCancel={returnToPosts}
          submitRequiresChanges
        />
      ) : (
        <div className="flex justify-content-center p-4">
          <ProgressSpinner aria-label="Cargando publicación" />
        </div>
      )}
    </Card>
  )
}

export default function PostFormPage() {
  const { postId } = useParams()

  if (postId === undefined) return <CreatePostForm />
  return <EditPostForm postIdText={postId} />
}
