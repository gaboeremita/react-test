import { useNavigate } from 'react-router'

import { Button } from 'primereact/button'
import { Column } from 'primereact/column'
import { confirmDialog } from 'primereact/confirmdialog'
import { DataTable, type DataTablePageEvent } from 'primereact/datatable'
import { Message } from 'primereact/message'
import { Tag } from 'primereact/tag'

import { getEditPostPath } from '../../routes/paths'
import {
  useDeletePostMutation,
  useGetPostsQuery,
} from '../../services/postsApi'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  POSTS_ROWS_PER_PAGE_OPTIONS,
  removeCreatedPost,
  selectCreatedPosts,
  selectDeletedPostIds,
  selectEditedPosts,
  selectPostsActiveFilter,
  selectPostsPagination,
  setPagination,
} from '../../store/slices/postsSlice'
import { showToast } from '../../store/slices/uiSlice'
import type { PostSummary } from '../../types/post'
import PostAuthorName from './PostAuthorName'

function renderAuthor(post: PostSummary) {
  return <PostAuthorName userId={post.userId} />
}

function renderTags(post: PostSummary) {
  return (
    <div className="flex flex-wrap gap-1">
      {post.tags.map((tag) => (
        <Tag key={tag} value={tag} severity="info" />
      ))}
    </div>
  )
}

function renderReactions(post: PostSummary) {
  return (
    <div className="flex gap-3 white-space-nowrap">
      <span aria-label={`${post.reactions.likes} me gusta`}>
        <i className="pi pi-thumbs-up mr-1" aria-hidden="true" />
        {post.reactions.likes}
      </span>
      <span aria-label={`${post.reactions.dislikes} no me gusta`}>
        <i className="pi pi-thumbs-down mr-1" aria-hidden="true" />
        {post.reactions.dislikes}
      </span>
    </div>
  )
}

export default function PostsTable() {
  const dispatch = useAppDispatch()
  const { firstRowIndex, rowsPerPage } = useAppSelector(selectPostsPagination)
  const activeFilter = useAppSelector(selectPostsActiveFilter)
  const createdPosts = useAppSelector(selectCreatedPosts)
  const editedPosts = useAppSelector(selectEditedPosts)
  const deletedPostIds = useAppSelector(selectDeletedPostIds)
  const navigate = useNavigate()
  const [deletePost] = useDeletePostMutation()

  const visibleCreatedPosts = activeFilter.kind === 'none' ? createdPosts : []
  const createdPostsOnPage = visibleCreatedPosts.slice(
    firstRowIndex,
    firstRowIndex + rowsPerPage,
  )
  const serverRowsOnPage = rowsPerPage - createdPostsOnPage.length
  const serverFirstRowIndex = Math.max(
    0,
    firstRowIndex - visibleCreatedPosts.length,
  )

  const {
    data: postsPage,
    isFetching,
    isError,
    refetch,
  } = useGetPostsQuery(
    {
      limit: serverRowsOnPage,
      skip: serverFirstRowIndex,
      filter: activeFilter,
    },
    { skip: serverRowsOnPage === 0 },
  )

  const serverPostsOnPage = serverRowsOnPage > 0 ? (postsPage?.posts ?? []) : []
  const remainingServerPostsOnPage = serverPostsOnPage.filter(
    (serverPost) => !deletedPostIds.includes(serverPost.id),
  )
  const postsOnPage: PostSummary[] = [
    ...createdPostsOnPage,
    ...remainingServerPostsOnPage.map((serverPost) => {
      const savedEdit = editedPosts[serverPost.id]
      return savedEdit
        ? { ...serverPost, title: savedEdit.title, tags: savedEdit.tags }
        : serverPost
    }),
  ]

  const deletedPostsCount =
    activeFilter.kind === 'none'
      ? deletedPostIds.length
      : serverPostsOnPage.length - remainingServerPostsOnPage.length
  const totalPosts =
    (postsPage?.total ?? 0) + visibleCreatedPosts.length - deletedPostsCount

  const deleteConfirmedPost = (post: PostSummary) => {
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

  const confirmPostDeletion = (post: PostSummary) => {
    confirmDialog({
      header: 'Eliminar publicación',
      message: `¿Eliminar la publicación «${post.title}»? Esta acción no se puede deshacer.`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptClassName: 'p-button-danger',
      defaultFocus: 'reject',
      accept: () => deleteConfirmedPost(post),
    })
  }

  const renderActions = (post: PostSummary) => (
    <div className="flex gap-1">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        aria-label={`Editar publicación ${post.id}`}
        tooltip="Editar"
        tooltipOptions={{ position: 'top' }}
        onClick={() => navigate(getEditPostPath(post.id))}
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        aria-label={`Eliminar publicación ${post.id}`}
        tooltip="Eliminar"
        tooltipOptions={{ position: 'top' }}
        onClick={() => confirmPostDeletion(post)}
      />
    </div>
  )

  const handlePageChange = (pageEvent: DataTablePageEvent) => {
    dispatch(
      setPagination({
        firstRowIndex: pageEvent.first,
        rowsPerPage: pageEvent.rows,
      }),
    )
  }

  if (isError) {
    return (
      <div className="flex flex-column align-items-start gap-3">
        <Message
          severity="error"
          text="No se pudieron cargar las publicaciones."
        />
        <Button
          label="Reintentar"
          icon="pi pi-refresh"
          outlined
          onClick={() => refetch()}
        />
      </div>
    )
  }

  return (
    <DataTable
      value={postsOnPage}
      dataKey="id"
      lazy
      paginator
      first={firstRowIndex}
      rows={rowsPerPage}
      rowsPerPageOptions={POSTS_ROWS_PER_PAGE_OPTIONS}
      totalRecords={totalPosts}
      onPage={handlePageChange}
      loading={isFetching}
      emptyMessage="No hay publicaciones."
      stripedRows
    >
      <Column field="id" header="ID" />
      <Column field="title" header="Título" />
      <Column header="Usuario" body={renderAuthor} />
      <Column header="Tags" body={renderTags} />
      <Column header="Reacciones" body={renderReactions} />
      <Column header="Acciones" body={renderActions} />
    </DataTable>
  )
}
