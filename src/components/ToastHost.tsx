import { useEffect, useRef } from 'react'

import { Toast } from 'primereact/toast'

import { useAppDispatch, useAppSelector } from '../store/hooks'
import { removeShownToasts, selectPendingToasts } from '../store/slices/uiSlice'

export default function ToastHost() {
  const dispatch = useAppDispatch()
  const pendingToasts = useAppSelector(selectPendingToasts)
  const toastRef = useRef<Toast>(null)

  useEffect(() => {
    if (pendingToasts.length === 0) return
    toastRef.current?.show(
      pendingToasts.map(({ severity, summary }) => ({ severity, summary })),
    )
    dispatch(removeShownToasts(pendingToasts.map((toast) => toast.id)))
  }, [dispatch, pendingToasts])

  return <Toast ref={toastRef} position="top-right" />
}
