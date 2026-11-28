import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
import type {
  CreatedPost,
  CreatedPostConfirmation,
  EditedPost,
  LocalPost,
  PostEdit,
  SavedPostEdit,
} from '../../types/post'
import type { PostsFilter } from '../../types/postsFilter'
import { readJson } from '../../utils/storage'
import { logout } from './authSlice'

export const POSTS_ROWS_PER_PAGE_OPTIONS = [10, 20, 50]
export const POSTS_STORAGE_KEY = 'posts'

export interface PostsPagination {
  firstRowIndex: number
  rowsPerPage: number
}

export interface PostsState {
  pagination: PostsPagination
  activeFilter: PostsFilter
  createdPosts: LocalPost[]
  editedPosts: Record<number, EditedPost>
  deletedPostIds: number[]
}

const initialState: PostsState = {
  pagination: { firstRowIndex: 0, rowsPerPage: POSTS_ROWS_PER_PAGE_OPTIONS[0] },
  activeFilter: { kind: 'none' },
  createdPosts: [],
  editedPosts: {},
  deletedPostIds: [],
}

const POSTS_FILTER_KINDS = new Set(['none', 'search', 'user', 'tag'])

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number')
}

function isLocalPost(value: unknown): value is LocalPost {
  return (
    isObject(value) &&
    typeof value.id === 'number' &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    Array.isArray(value.tags) &&
    typeof value.userId === 'number'
  )
}

function isEditedPost(value: unknown): value is EditedPost {
  return (
    isObject(value) &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    Array.isArray(value.tags) &&
    typeof value.userId === 'number' &&
    isObject(value.reactions)
  )
}

function isPostsState(value: unknown): value is PostsState {
  if (!isObject(value)) return false
  const {
    pagination,
    activeFilter,
    createdPosts,
    editedPosts,
    deletedPostIds,
  } = value
  return (
    isObject(pagination) &&
    typeof pagination.firstRowIndex === 'number' &&
    typeof pagination.rowsPerPage === 'number' &&
    isObject(activeFilter) &&
    POSTS_FILTER_KINDS.has(activeFilter.kind as string) &&
    Array.isArray(createdPosts) &&
    createdPosts.every(isLocalPost) &&
    isObject(editedPosts) &&
    Object.values(editedPosts).every(isEditedPost) &&
    isNumberArray(deletedPostIds)
  )
}

function loadInitialState(): PostsState {
  const storedPostsState = readJson(POSTS_STORAGE_KEY)
  if (!isPostsState(storedPostsState)) return initialState
  return {
    ...storedPostsState,
    createdPosts: storedPostsState.createdPosts.filter(
      (post) => !post.isSaving,
    ),
  }
}

const postsSlice = createSlice({
  name: 'posts',
  initialState: loadInitialState,
  reducers: {
    setPagination(state, action: PayloadAction<PostsPagination>) {
      state.pagination = action.payload
    },
    setActiveFilter(state, action: PayloadAction<PostsFilter>) {
      state.activeFilter = action.payload
      state.pagination.firstRowIndex = 0
    },
    addCreatedPost(state, action: PayloadAction<CreatedPost>) {
      state.createdPosts.unshift({
        ...action.payload,
        reactions: { likes: 0, dislikes: 0 },
        isSaving: true,
      })
      state.activeFilter = { kind: 'none' }
      state.pagination.firstRowIndex = 0
    },
    confirmCreatedPost(state, action: PayloadAction<CreatedPostConfirmation>) {
      const savingPost = state.createdPosts.find(
        (post) => post.id === action.payload.temporaryId,
      )
      if (!savingPost) return
      const highestConfirmedId = Math.max(
        0,
        ...state.createdPosts
          .filter((post) => !post.isSaving)
          .map((post) => post.id),
      )
      savingPost.id = Math.max(action.payload.serverId, highestConfirmedId + 1)
      savingPost.isSaving = false
    },
    updateCreatedPost(state, action: PayloadAction<PostEdit>) {
      const createdPost = state.createdPosts.find(
        (post) => post.id === action.payload.postId,
      )
      if (createdPost) Object.assign(createdPost, action.payload.values)
    },
    saveEditedPost(state, action: PayloadAction<SavedPostEdit>) {
      state.editedPosts[action.payload.postId] = action.payload.editedPost
    },
    discardEditedPost(state, action: PayloadAction<number>) {
      delete state.editedPosts[action.payload]
    },
    removeCreatedPost(state, action: PayloadAction<number>) {
      state.createdPosts = state.createdPosts.filter(
        (post) => post.id !== action.payload,
      )
    },
    markPostDeleted(state, action: PayloadAction<number>) {
      if (!state.deletedPostIds.includes(action.payload)) {
        state.deletedPostIds.push(action.payload)
      }
      delete state.editedPosts[action.payload]
    },
    restoreDeletedPost(state, action: PayloadAction<number>) {
      state.deletedPostIds = state.deletedPostIds.filter(
        (postId) => postId !== action.payload,
      )
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => initialState)
  },
})

export const {
  setPagination,
  setActiveFilter,
  addCreatedPost,
  confirmCreatedPost,
  updateCreatedPost,
  saveEditedPost,
  discardEditedPost,
  removeCreatedPost,
  markPostDeleted,
  restoreDeletedPost,
} = postsSlice.actions

export const selectPostsPagination = (state: RootState) =>
  state.posts.pagination
export const selectPostsActiveFilter = (state: RootState) =>
  state.posts.activeFilter
export const selectCreatedPosts = (state: RootState) => state.posts.createdPosts
export const selectEditedPosts = (state: RootState) => state.posts.editedPosts
export const selectDeletedPostIds = (state: RootState) =>
  state.posts.deletedPostIds

export default postsSlice.reducer
