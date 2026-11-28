import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
import type { CreatedPost, LocalPost } from '../../types/post'
import type { PostsFilter } from '../../types/postsFilter'
import { logout } from './authSlice'

export const POSTS_ROWS_PER_PAGE_OPTIONS = [10, 20, 50]

export interface PostsPagination {
  firstRowIndex: number
  rowsPerPage: number
}

export interface PostsState {
  pagination: PostsPagination
  activeFilter: PostsFilter
  createdPosts: LocalPost[]
}

const initialState: PostsState = {
  pagination: { firstRowIndex: 0, rowsPerPage: POSTS_ROWS_PER_PAGE_OPTIONS[0] },
  activeFilter: { kind: 'none' },
  createdPosts: [],
}

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setPagination(state, action: PayloadAction<PostsPagination>) {
      state.pagination = action.payload
    },
    setActiveFilter(state, action: PayloadAction<PostsFilter>) {
      state.activeFilter = action.payload
      state.pagination.firstRowIndex = 0
    },
    addCreatedPost(state, action: PayloadAction<CreatedPost>) {
      const newestCreatedPost = state.createdPosts[0]
      const uniqueId = newestCreatedPost
        ? Math.max(action.payload.id, newestCreatedPost.id + 1)
        : action.payload.id
      state.createdPosts.unshift({
        ...action.payload,
        id: uniqueId,
        reactions: { likes: 0, dislikes: 0 },
      })
      state.activeFilter = { kind: 'none' }
      state.pagination.firstRowIndex = 0
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => initialState)
  },
})

export const { setPagination, setActiveFilter, addCreatedPost } =
  postsSlice.actions

export const selectPostsPagination = (state: RootState) =>
  state.posts.pagination
export const selectPostsActiveFilter = (state: RootState) =>
  state.posts.activeFilter
export const selectCreatedPosts = (state: RootState) => state.posts.createdPosts

export default postsSlice.reducer
