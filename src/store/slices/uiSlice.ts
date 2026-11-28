import {
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
  nanoid,
  type PayloadAction,
} from '@reduxjs/toolkit'

import type { RootState } from '..'
import { api } from '../../services/api'
import { logout } from './authSlice'

export interface ToastNotification {
  id: string
  severity: 'success' | 'error'
  summary: string
}

export interface UiState {
  pendingToasts: ToastNotification[]
  pendingRequestIds: string[]
}

const initialState: UiState = {
  pendingToasts: [],
  pendingRequestIds: [],
}

const isApiAction = (action: { type: string }) =>
  action.type.startsWith(`${api.reducerPath}/`)

const removeFinishedRequest = (
  state: UiState,
  action: { type: string; meta: { requestId: string } },
) => {
  if (!isApiAction(action)) return
  state.pendingRequestIds = state.pendingRequestIds.filter(
    (requestId) => requestId !== action.meta.requestId,
  )
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: {
      reducer(state, action: PayloadAction<ToastNotification>) {
        state.pendingToasts.push(action.payload)
      },
      prepare(toast: Omit<ToastNotification, 'id'>) {
        return { payload: { ...toast, id: nanoid() } }
      },
    },
    removeShownToasts(state, action: PayloadAction<string[]>) {
      state.pendingToasts = state.pendingToasts.filter(
        (toast) => !action.payload.includes(toast.id),
      )
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addMatcher(isPending, (state, action) => {
        if (!isApiAction(action)) return
        state.pendingRequestIds.push(action.meta.requestId)
      })
      .addMatcher(isFulfilled, removeFinishedRequest)
      .addMatcher(isRejected, removeFinishedRequest)
  },
})

export const { showToast, removeShownToasts } = uiSlice.actions

export const selectPendingToasts = (state: RootState) => state.ui.pendingToasts

export const selectHasPendingRequests = (state: RootState) =>
  state.ui.pendingRequestIds.length > 0

export default uiSlice.reducer
