import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
import type { AuthSession, AuthUser } from '../../types/auth'
import { readJson } from '../../utils/storage'

export const AUTH_STORAGE_KEY = 'auth'

export interface AuthState {
  token: string | null
  user: AuthUser | null
}

const LOGGED_OUT: AuthState = { token: null, user: null }

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null) return false
  const { token, user } = value as Partial<AuthSession>
  return typeof token === 'string' && typeof user === 'object' && user !== null
}

function loadInitialState(): AuthState {
  const stored = readJson(AUTH_STORAGE_KEY)
  return isAuthSession(stored) ? stored : LOGGED_OUT
}

const authSlice = createSlice({
  name: 'auth',
  initialState: loadInitialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthSession>) {
      state.token = action.payload.token
      state.user = action.payload.user
    },
    logout() {
      return LOGGED_OUT
    },
  },
})

export const { setCredentials, logout } = authSlice.actions

export const selectToken = (state: RootState) => state.auth.token
export const selectUser = (state: RootState) => state.auth.user

export default authSlice.reducer
