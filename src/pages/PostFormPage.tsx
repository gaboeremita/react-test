import { useNavigate } from 'react-router'

import { Card } from 'primereact/card'

import PostForm from '../components/Posts/PostForm'
import { PATHS } from '../routes/paths'
import { useCreatePostMutation } from '../services/postsApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectUser } from '../store/slices/authSlice'
import { addCreatedPost } from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type { PostFormValues } from '../types/post'

export default function PostFormPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector(selectUser)
  const [createPost, { isLoading: isCreatingPost }] = useCreatePostMutation()

  const handleSubmit = async (postFormValues: PostFormValues) => {
    if (!user) return

    const result = await createPost({ ...postFormValues, userId: user.id })
    if (result.error) {
      dispatch(
        showToast({
          severity: 'error',
          summary: 'No se pudo crear la publicación.',
        }),
      )
      return
    }

    dispatch(addCreatedPost(result.data))
    dispatch(showToast({ severity: 'success', summary: 'Publicación creada.' }))
    navigate(PATHS.posts)
  }

  return (
    <Card title="Nueva publicación" className="max-w-50rem">
      <PostForm
        onSubmit={handleSubmit}
        onCancel={() => navigate(PATHS.posts)}
        isSubmitting={isCreatingPost}
      />
    </Card>
  )
}
