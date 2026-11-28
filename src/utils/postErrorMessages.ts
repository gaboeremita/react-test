import {
  CONNECTION_ERROR_MESSAGE,
  getApiErrorKind,
  type ApiError,
} from './apiErrors'

export function getPostLoadFailureMessage(
  postIdText: string,
  error: ApiError | undefined,
) {
  switch (getApiErrorKind(error)) {
    case 'unauthorized':
      return null
    case 'notFound':
    case 'badRequest':
      return `La publicación ${postIdText} no existe.`
    case 'network':
      return CONNECTION_ERROR_MESSAGE
    case 'server':
      return `El servidor no pudo cargar la publicación ${postIdText}. Intente de nuevo.`
  }
}

export function getPostCreateFailureMessage(error: ApiError | undefined) {
  switch (getApiErrorKind(error)) {
    case 'unauthorized':
      return null
    case 'network':
      return CONNECTION_ERROR_MESSAGE
    case 'badRequest':
    case 'notFound':
    case 'server':
      return 'El servidor no pudo crear la publicación. Intente de nuevo.'
  }
}

export function getPostUpdateFailureMessage(
  postId: number,
  error: ApiError | undefined,
) {
  switch (getApiErrorKind(error)) {
    case 'unauthorized':
      return null
    case 'notFound':
      return `La publicación ${postId} ya no existe.`
    case 'network':
      return CONNECTION_ERROR_MESSAGE
    case 'badRequest':
    case 'server':
      return `El servidor no pudo actualizar la publicación ${postId}. Intente de nuevo.`
  }
}

export function getPostDeleteFailureMessage(
  postId: number,
  error: ApiError | undefined,
) {
  switch (getApiErrorKind(error)) {
    case 'unauthorized':
      return null
    case 'notFound':
      return `La publicación ${postId} ya no existe.`
    case 'network':
      return CONNECTION_ERROR_MESSAGE
    case 'badRequest':
    case 'server':
      return `El servidor no pudo eliminar la publicación ${postId}. Intente de nuevo.`
  }
}
