import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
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
}

const initialState: PostsState = {
  pagination: { firstRowIndex: 0, rowsPerPage: POSTS_ROWS_PER_PAGE_OPTIONS[0] },
  activeFilter: { kind: 'none' },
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
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => initialState)
  },
})

export const { setPagination, setActiveFilter } = postsSlice.actions

export const selectPostsPagination = (state: RootState) =>
  state.posts.pagination
export const selectPostsActiveFilter = (state: RootState) =>
  state.posts.activeFilter

export default postsSlice.reducer
