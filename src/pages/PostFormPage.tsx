import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router'

import { Card } from 'primereact/card'
import { ProgressSpinner } from 'primereact/progressspinner'

import PostForm from '../components/Posts/PostForm'
import { PATHS } from '../routes/paths'
import {
  useCreatePostMutation,
  useGetPostQuery,
  useUpdatePostMutation,
} from '../services/postsApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectUser } from '../store/slices/authSlice'
import {
  addCreatedPost,
  selectCreatedPosts,
  selectDeletedPostIds,
  selectEditedPosts,
  updateCreatedPost,
} from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type { PostFormValues } from '../types/post'
import {
  getPostCreateFailureMessage,
  getPostLoadFailureMessage,
} from '../utils/postErrorMessages'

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

  const reportFailure = (summary: string | null) => {
    if (summary) dispatch(showToast({ severity: 'error', summary }))
  }

  return { returnToPosts, finishWithSuccess, reportFailure }
}

function CreatePostForm() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)
  const [createPost, { isLoading: isCreatingPost }] = useCreatePostMutation()
  const { returnToPosts, finishWithSuccess, reportFailure } =
    useFinishPostForm()

  const handleSubmit = async (postFormValues: PostFormValues) => {
    if (!user) return

    const result = await createPost({ ...postFormValues, userId: user.id })
    if (result.error) {
      reportFailure(getPostCreateFailureMessage(result.error))
      return
    }

    dispatch(addCreatedPost(result.data))
    finishWithSuccess('Publicación creada.')
  }

  return (
    <Card title="Nueva publicación" className={POST_FORM_CARD_CLASS_NAME}>
      <PostForm
        onSubmit={handleSubmit}
        onCancel={returnToPosts}
        isSubmitting={isCreatingPost}
      />
    </Card>
  )
}

function EditPostForm({ postIdText }: { postIdText: string }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const postId = Number(postIdText)
  const isValidPostId = Number.isInteger(postId) && postId > 0

  const createdPost = useAppSelector(selectCreatedPosts).find(
    (post) => post.id === postId,
  )
  const savedEdit = useAppSelector(selectEditedPosts)[postId]
  const isDeletedPost = useAppSelector(selectDeletedPostIds).includes(postId)
  const { data: serverPost, error: loadError } = useGetPostQuery(postId, {
    skip: !isValidPostId || isDeletedPost || Boolean(createdPost),
  })
  const [updatePost] = useUpdatePostMutation()
  const { returnToPosts, finishWithSuccess } = useFinishPostForm()

  const hasLoadFailed = !isValidPostId || isDeletedPost || Boolean(loadError)
  let loadFailureMessage: string | null | undefined
  if (!isValidPostId) {
    loadFailureMessage = `La publicación «${postIdText}» no existe.`
  } else if (isDeletedPost) {
    loadFailureMessage = `La publicación ${postIdText} no existe.`
  } else if (loadError) {
    loadFailureMessage = getPostLoadFailureMessage(postIdText, loadError)
  }
  const hasReportedLoadFailureRef = useRef(false)

  useEffect(() => {
    if (!hasLoadFailed || hasReportedLoadFailureRef.current) return
    hasReportedLoadFailureRef.current = true
    if (loadFailureMessage) {
      dispatch(showToast({ severity: 'error', summary: loadFailureMessage }))
    }
    navigate(PATHS.posts, { replace: true })
  }, [hasLoadFailed, loadFailureMessage, dispatch, navigate])

  const handleSubmit = (postFormValues: PostFormValues) => {
    if (createdPost) {
      dispatch(updateCreatedPost({ postId, values: postFormValues }))
      finishWithSuccess('Publicación actualizada.')
      return
    }

    void updatePost({ postId, values: postFormValues })
    returnToPosts()
  }

  const postToEdit = createdPost ?? serverPost
  const initialValues = postToEdit && {
    ...toPostFormValues(postToEdit),
    ...(createdPost ? undefined : savedEdit),
  }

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
