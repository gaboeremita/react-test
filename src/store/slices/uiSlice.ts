import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'

export interface ToastNotification {
  id: string
  severity: 'success' | 'error'
  summary: string
}

export interface UiState {
  pendingToasts: ToastNotification[]
}

const initialState: UiState = {
  pendingToasts: [],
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
})

export const { showToast, removeShownToasts } = uiSlice.actions

export const selectPendingToasts = (state: RootState) => state.ui.pendingToasts

export default uiSlice.reducer
