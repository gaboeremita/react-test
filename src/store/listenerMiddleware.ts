import { createListenerMiddleware } from '@reduxjs/toolkit'

import type { RootState } from '.'

import { api } from '../services/api'
import { removeKey, writeJson } from '../utils/storage'
import { AUTH_STORAGE_KEY, logout, setCredentials } from './slices/authSlice'
import { POSTS_STORAGE_KEY } from './slices/postsSlice'

export const listenerMiddleware = createListenerMiddleware()

listenerMiddleware.startListening({
  actionCreator: setCredentials,
  effect: (action) => {
    writeJson(AUTH_STORAGE_KEY, action.payload)
  },
})

listenerMiddleware.startListening({
  actionCreator: logout,
  effect: (_action, listenerApi) => {
    removeKey(AUTH_STORAGE_KEY)
    removeKey(POSTS_STORAGE_KEY)
    listenerApi.dispatch(api.util.resetApiState())
  },
})

listenerMiddleware.startListening({
  predicate: (action) => action.type.startsWith('posts/'),
  effect: (_action, listenerApi) => {
    writeJson(POSTS_STORAGE_KEY, (listenerApi.getState() as RootState).posts)
  },
})
