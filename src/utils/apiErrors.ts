import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

export type ApiError = FetchBaseQueryError | SerializedError

export type ApiErrorKind =
  'badRequest' | 'unauthorized' | 'notFound' | 'network' | 'server'

export const CONNECTION_ERROR_MESSAGE =
  'No se pudo conectar con el servidor. Intente de nuevo.'

export function getQueryRejectionError(rejection: unknown) {
  const { error, isUnhandledError } = rejection as {
    error: ApiError
    isUnhandledError: boolean
  }
  return isUnhandledError ? undefined : error
}

export function getApiErrorKind(error: ApiError | undefined): ApiErrorKind {
  if (!error || !('status' in error)) return 'server'

  switch (error.status) {
    case 'FETCH_ERROR':
    case 'TIMEOUT_ERROR':
      return 'network'
    case 400:
      return 'badRequest'
    case 401:
      return 'unauthorized'
    case 404:
      return 'notFound'
    default:
      return 'server'
  }
}
