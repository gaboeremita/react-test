import { Button } from 'primereact/button'
import { Column } from 'primereact/column'
import { DataTable, type DataTablePageEvent } from 'primereact/datatable'
import { Message } from 'primereact/message'
import { Tag } from 'primereact/tag'

import { useGetPostsQuery } from '../../services/postsApi'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  POSTS_ROWS_PER_PAGE_OPTIONS,
  selectCreatedPosts,
  selectPostsActiveFilter,
  selectPostsPagination,
  setPagination,
} from '../../store/slices/postsSlice'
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

  const postsOnPage: PostSummary[] = [
    ...createdPostsOnPage,
    ...(serverRowsOnPage > 0 ? (postsPage?.posts ?? []) : []),
  ]
  const totalPosts = (postsPage?.total ?? 0) + visibleCreatedPosts.length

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
    </DataTable>
  )
}
