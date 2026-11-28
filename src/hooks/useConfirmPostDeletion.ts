import { confirmDialog } from 'primereact/confirmdialog'

import { useDeletePostMutation } from '../services/postsApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  removeCreatedPost,
  selectCreatedPosts,
} from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type { PostSummary } from '../types/post'

type PostToDelete = Pick<PostSummary, 'id' | 'title'>

export function useConfirmPostDeletion() {
  const dispatch = useAppDispatch()
  const createdPosts = useAppSelector(selectCreatedPosts)
  const [deletePost] = useDeletePostMutation()

  const deleteConfirmedPost = (post: PostToDelete) => {
    const isCreatedPost = createdPosts.some(
      (createdPost) => createdPost.id === post.id,
    )
    if (isCreatedPost) {
      dispatch(removeCreatedPost(post.id))
      dispatch(
        showToast({ severity: 'success', summary: 'Publicación eliminada.' }),
      )
      return
    }
    void deletePost(post.id)
  }

  return (post: PostToDelete, onDeletionConfirmed?: () => void) => {
    confirmDialog({
      header: 'Eliminar publicación',
      message: `¿Eliminar la publicación «${post.title}»? Esta acción no se puede deshacer.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      defaultFocus: 'reject',
      accept: () => {
        onDeletionConfirmed?.()
        deleteConfirmedPost(post)
      },
    })
  }
}
