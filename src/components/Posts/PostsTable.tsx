import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

import { Button } from 'primereact/button'
import { Column } from 'primereact/column'
import {
  DataTable,
  type DataTableFilterEvent,
  type DataTablePageEvent,
} from 'primereact/datatable'
import { Message } from 'primereact/message'
import { Skeleton } from 'primereact/skeleton'

import { SEARCH_DELAY_IN_MILLISECONDS } from '../../config'
import { useConfirmPostDeletion } from '../../hooks/useConfirmPostDeletion'
import { getEditPostPath, getPostDetailsPath } from '../../routes/paths'
import { useGetPostsQuery } from '../../services/postsApi'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  POSTS_ROWS_PER_PAGE_OPTIONS,
  selectCreatedPosts,
  selectDeletedPostIds,
  selectEditedPosts,
  selectPostsActiveFilter,
  selectPostsPagination,
  setActiveFilter,
  setPagination,
} from '../../store/slices/postsSlice'
import type { PostSummary } from '../../types/post'
import type { PostsFilter } from '../../types/postsFilter'
import PostAuthorName from './PostAuthorName'
import PostReactionCounts from './PostReactionCounts'
import PostTagList from './PostTagList'

const SKELETON_ROW_KEY_PREFIX = 'skeleton-'

const columnSkeletons = {
  id: <Skeleton width="2rem" />,
  title: <Skeleton width="80%" />,
  author: <Skeleton width="8rem" />,
  tags: (
    <div className="flex gap-1">
      <Skeleton width="4rem" height="1.5rem" borderRadius="1rem" />
      <Skeleton width="4rem" height="1.5rem" borderRadius="1rem" />
    </div>
  ),
  reactions: <Skeleton width="6rem" />,
  actions: (
    <div className="flex gap-1">
      <Skeleton shape="circle" size="2.5rem" />
      <Skeleton shape="circle" size="2.5rem" />
      <Skeleton shape="circle" size="2.5rem" />
    </div>
  ),
}

function renderSkeletonCell(cellSkeleton: ReactNode) {
  return () => <div aria-hidden="true">{cellSkeleton}</div>
}

interface PostsTableRow extends PostSummary {
  isSaving?: boolean
}

function renderId(post: PostsTableRow) {
  if (post.isSaving) {
    return (
      <i
        className="pi pi-spin pi-spinner"
        role="status"
        aria-label="Guardando publicación"
      />
    )
  }
  return post.id
}

interface FilterablePost {
  title: string
  body: string
  tags: string[]
  userId: number
}

function matchesPostsFilter(post: FilterablePost, filter: PostsFilter) {
  switch (filter.kind) {
    case 'none':
      return true
    case 'search': {
      const searchText = filter.searchText.toLowerCase()
      return (
        post.title.toLowerCase().includes(searchText) ||
        post.body.toLowerCase().includes(searchText)
      )
    }
    case 'user':
      return post.userId === filter.userId
    case 'tag':
      return post.tags.includes(filter.tag)
  }
}

function getGlobalFilterText(filterEvent: DataTableFilterEvent) {
  const globalFilter = filterEvent.filters.global
  if (!globalFilter || !('value' in globalFilter)) return ''
  return String(globalFilter.value ?? '').trim()
}

function renderAuthor(post: PostSummary) {
  return <PostAuthorName userId={post.userId} />
}

function renderTags(post: PostSummary) {
  return <PostTagList tags={post.tags} />
}

function renderReactions(post: PostSummary) {
  return <PostReactionCounts reactions={post.reactions} />
}

interface PostsTableProps {
  searchText: string
}

export default function PostsTable({ searchText }: PostsTableProps) {
  const dispatch = useAppDispatch()
  const { firstRowIndex, rowsPerPage } = useAppSelector(selectPostsPagination)
  const activeFilter = useAppSelector(selectPostsActiveFilter)
  const createdPosts = useAppSelector(selectCreatedPosts)
  const editedPosts = useAppSelector(selectEditedPosts)
  const deletedPostIds = useAppSelector(selectDeletedPostIds)
  const navigate = useNavigate()
  const confirmPostDeletion = useConfirmPostDeletion()

  const isFiltering = activeFilter.kind !== 'none'
  const matchingCreatedPosts = createdPosts.filter((createdPost) =>
    matchesPostsFilter(createdPost, activeFilter),
  )
  const matchingEditedPosts: PostsTableRow[] = isFiltering
    ? Object.entries(editedPosts)
        .map(([postIdText, editedPost]) => ({
          id: Number(postIdText),
          ...editedPost,
        }))
        .filter((editedPost) => matchesPostsFilter(editedPost, activeFilter))
    : []
  const localPosts: PostsTableRow[] = [
    ...matchingCreatedPosts,
    ...matchingEditedPosts,
  ]
  const localPostsOnPage = localPosts.slice(
    firstRowIndex,
    firstRowIndex + rowsPerPage,
  )
  const serverRowsOnPage = rowsPerPage - localPostsOnPage.length
  const serverFirstRowIndex = Math.max(0, firstRowIndex - localPosts.length)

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
    (serverPost) =>
      !deletedPostIds.includes(serverPost.id) &&
      !(isFiltering && serverPost.id in editedPosts),
  )
  const postsOnPage: PostsTableRow[] = [
    ...localPostsOnPage,
    ...remainingServerPostsOnPage.map((serverPost) => {
      const savedEdit = editedPosts[serverPost.id]
      return savedEdit
        ? { ...serverPost, title: savedEdit.title, tags: savedEdit.tags }
        : serverPost
    }),
  ]

  const removedServerPostsCount = isFiltering
    ? serverPostsOnPage.length - remainingServerPostsOnPage.length
    : deletedPostIds.length
  const totalPosts =
    (postsPage?.total ?? 0) + localPosts.length - removedServerPostsCount

  const renderActions = (post: PostsTableRow) => (
    <div className="flex gap-1">
      <Button
        icon="pi pi-eye"
        rounded
        text
        aria-label={`Ver publicación ${post.id}`}
        tooltip="Ver"
        tooltipOptions={{ position: 'top' }}
        disabled={post.isSaving}
        onClick={() => navigate(getPostDetailsPath(post.id))}
      />
      <Button
        icon="pi pi-pencil"
        rounded
        text
        aria-label={`Editar publicación ${post.id}`}
        tooltip="Editar"
        tooltipOptions={{ position: 'top' }}
        disabled={post.isSaving}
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
        disabled={post.isSaving}
        onClick={() => confirmPostDeletion(post)}
      />
    </div>
  )

  const skeletonRows = Array.from({ length: rowsPerPage }, (_, rowIndex) => ({
    id: `${SKELETON_ROW_KEY_PREFIX}${rowIndex}`,
  }))

  const handleGlobalFilter = (filterEvent: DataTableFilterEvent) => {
    const filterText = getGlobalFilterText(filterEvent)
    if (filterText) {
      dispatch(setActiveFilter({ kind: 'search', searchText: filterText }))
    }
  }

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
      value={isFetching ? skeletonRows : postsOnPage}
      dataKey="id"
      lazy
      paginator
      first={firstRowIndex}
      rows={rowsPerPage}
      rowsPerPageOptions={POSTS_ROWS_PER_PAGE_OPTIONS}
      totalRecords={totalPosts}
      onPage={handlePageChange}
      globalFilter={searchText}
      onFilter={handleGlobalFilter}
      filterDelay={SEARCH_DELAY_IN_MILLISECONDS}
      aria-busy={isFetching}
      emptyMessage="No hay publicaciones."
      stripedRows
    >
      <Column
        header="ID"
        body={isFetching ? renderSkeletonCell(columnSkeletons.id) : renderId}
      />
      <Column
        field="title"
        header="Título"
        body={
          isFetching ? renderSkeletonCell(columnSkeletons.title) : undefined
        }
      />
      <Column
        header="Usuario"
        body={
          isFetching ? renderSkeletonCell(columnSkeletons.author) : renderAuthor
        }
      />
      <Column
        header="Tags"
        body={
          isFetching ? renderSkeletonCell(columnSkeletons.tags) : renderTags
        }
      />
      <Column
        header="Reacciones"
        body={
          isFetching
            ? renderSkeletonCell(columnSkeletons.reactions)
            : renderReactions
        }
      />
      <Column
        header="Acciones"
        body={
          isFetching
            ? renderSkeletonCell(columnSkeletons.actions)
            : renderActions
        }
      />
    </DataTable>
  )
}
