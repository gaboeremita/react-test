import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { PATHS } from '../routes/paths'
import { useGetPostQuery } from '../services/postsApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  selectCreatedPosts,
  selectDeletedPostIds,
  selectEditedPosts,
} from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type { PostDetails } from '../types/post'
import { getPostLoadFailureMessage } from '../utils/postErrorMessages'

export function usePostDetails(postIdText: string) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const postId = Number(postIdText)
  const isValidPostId = Number.isInteger(postId) && postId > 0

  const createdPost = useAppSelector(selectCreatedPosts).find(
    (post) => post.id === postId,
  )
  const savedEdit = useAppSelector(selectEditedPosts)[postId]
  const isDeletedPost = useAppSelector(selectDeletedPostIds).includes(postId)
  const [isLeavingPost, setIsLeavingPost] = useState(false)
  const { data: serverPost, error: loadError } = useGetPostQuery(postId, {
    skip:
      !isValidPostId || isLeavingPost || isDeletedPost || Boolean(createdPost),
  })

  const hasLoadFailed =
    !isLeavingPost && (!isValidPostId || isDeletedPost || Boolean(loadError))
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

  let post: PostDetails | undefined
  if (createdPost) {
    post = { ...createdPost, views: 0 }
  } else if (serverPost) {
    post = { ...serverPost, ...savedEdit }
  }

  const leavePost = () => setIsLeavingPost(true)

  return { postId, post, isCreatedPost: Boolean(createdPost), leavePost }
}
