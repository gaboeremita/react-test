import { createEntityAdapter, createSlice } from '@reduxjs/toolkit'

import type { RootState } from '..'
import { usersApi } from '../../services/usersApi'
import type { UserName } from '../../types/user'
import { logout } from './authSlice'

const userNamesAdapter = createEntityAdapter<UserName>()

const initialState = userNamesAdapter.getInitialState()

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addMatcher(
        usersApi.endpoints.getUserName.matchFulfilled,
        (state, action) => {
          userNamesAdapter.upsertOne(state, action.payload)
        },
      )
      .addMatcher(
        usersApi.endpoints.searchUserNames.matchFulfilled,
        (state, action) => {
          userNamesAdapter.upsertMany(state, action.payload)
        },
      )
  },
})

export const { selectById: selectUserNameById } = userNamesAdapter.getSelectors(
  (state: RootState) => state.users,
)

export default usersSlice.reducer
