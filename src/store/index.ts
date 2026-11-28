import { combineReducers, configureStore } from '@reduxjs/toolkit'

import { api } from '../services/api'
import { listenerMiddleware } from './listenerMiddleware'
import authReducer from './slices/authSlice'
import postsReducer from './slices/postsSlice'
import uiReducer from './slices/uiSlice'
import usersReducer from './slices/usersSlice'

const rootReducer = combineReducers({
  auth: authReducer,
  posts: postsReducer,
  ui: uiReducer,
  users: usersReducer,
  [api.reducerPath]: api.reducer,
})

export type RootState = ReturnType<typeof rootReducer>

export function setupStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .prepend(listenerMiddleware.middleware)
        .concat(api.middleware),
  })
}

export type AppStore = ReturnType<typeof setupStore>
export type AppDispatch = AppStore['dispatch']
