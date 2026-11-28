import { createListenerMiddleware } from '@reduxjs/toolkit'

import { api } from '../services/api'
import { removeKey, writeJson } from '../utils/storage'
import { AUTH_STORAGE_KEY, logout, setCredentials } from './slices/authSlice'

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
    listenerApi.dispatch(api.util.resetApiState())
  },
})
