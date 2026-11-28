import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'
import { Navigate, useLocation } from 'react-router'

import { Card } from 'primereact/card'

import LoginForm from '../components/Login/LoginForm'
import { PATHS, type RedirectState } from '../routes/paths'
import { useLoginMutation } from '../services/authApi'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectToken, setCredentials } from '../store/slices/authSlice'
import type { LoginCredentials } from '../types/auth'
import { CONNECTION_ERROR_MESSAGE, getApiErrorKind } from '../utils/apiErrors'

function getLoginErrorMessage(
  error: FetchBaseQueryError | SerializedError | undefined,
) {
  if (!error) return undefined
  const errorKind = getApiErrorKind(error)
  if (errorKind === 'badRequest' || errorKind === 'unauthorized') {
    return 'Usuario o contraseña incorrectos.'
  }
  return CONNECTION_ERROR_MESSAGE
}

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const token = useAppSelector(selectToken)
  const location = useLocation()
  const [login, { isLoading, error }] = useLoginMutation()

  const handleLogin = async (credentials: LoginCredentials) => {
    const result = await login(credentials)
    if (result.data) dispatch(setCredentials(result.data))
  }

  if (token) {
    const from = (location.state as RedirectState | null)?.from ?? PATHS.posts
    return <Navigate to={from} replace />
  }

  return (
    <main className="flex align-items-center justify-content-center min-h-screen p-3">
      <Card title="Iniciar sesión" className="w-full max-w-25rem">
        <LoginForm
          onSubmit={handleLogin}
          isLoading={isLoading}
          errorMessage={getLoginErrorMessage(error)}
        />
      </Card>
    </main>
  )
}
