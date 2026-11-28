import { Navigate, Outlet, useLocation } from 'react-router'

import { useGetMeQuery } from '../services/authApi'
import { useAppSelector } from '../store/hooks'
import { selectToken } from '../store/slices/authSlice'
import { PATHS, type RedirectState } from './paths'

export default function RequireAuth() {
  const token = useAppSelector(selectToken)
  const location = useLocation()

  useGetMeQuery(undefined, { skip: !token })

  if (!token) {
    const state: RedirectState = { from: location.pathname + location.search }
    return <Navigate to={PATHS.login} replace state={state} />
  }

  return <Outlet />
}
