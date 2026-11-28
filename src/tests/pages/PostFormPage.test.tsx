import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { AUTH_STORAGE_KEY } from '../../store/slices/authSlice'
import {
  mockFetch,
  renderRoute,
  TEST_SESSION,
  TEST_USER,
  type MockResponse,
} from '../utils'

const EMPTY_POSTS_PAGE = { posts: [], total: 251, skip: 0, limit: 10 }

describe('PostFormPage', () => {
  it('shows a created post in the table before the server confirms it', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    let confirmCreation: (response: MockResponse) => void = () => {}
    const serverConfirmation = new Promise<MockResponse>((resolve) => {
      confirmCreation = resolve
    })
    const fetchMock = mockFetch((route) => {
      if (route === 'POST /auth/posts/add') return serverConfirmation
      if (route === 'GET /auth/posts') {
        return { status: 200, body: EMPTY_POSTS_PAGE }
      }
      if (route === 'GET /auth/posts/tag-list') {
        return { status: 200, body: [] }
      }
      return { status: 200, body: TEST_USER }
    })
    const { router } = renderRoute('/posts/new')
    const user = userEvent.setup()

    await user.type(
      await screen.findByLabelText('Título'),
      'Mi primera publicación',
    )
    await user.type(screen.getByLabelText('Contenido'), 'Contenido de prueba')
    await user.type(screen.getByLabelText('Tags'), 'react{enter}')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/posts'))
    expect(
      await screen.findByRole('cell', { name: 'Mi primera publicación' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('status', { name: 'Guardando publicación' }),
    ).toBeInTheDocument()

    confirmCreation({
      status: 201,
      body: {
        id: 252,
        title: 'Mi primera publicación',
        body: 'Contenido de prueba',
        tags: ['react'],
        userId: TEST_USER.id,
      },
    })
    expect(await screen.findByText('Publicación creada.')).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '252' })).toBeInTheDocument()
    expect(
      screen.queryByRole('status', { name: 'Guardando publicación' }),
    ).not.toBeInTheDocument()

    const createRequest = fetchMock.mock.calls
      .map(([request]) => request as Request)
      .find((request) => request.method === 'POST')
    expect(await createRequest?.json()).toEqual({
      title: 'Mi primera publicación',
      body: 'Contenido de prueba',
      tags: ['react'],
      userId: TEST_USER.id,
    })
  })

  it('edits a post and shows the change in the table', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const originalPost = {
      id: 1,
      title: 'Título original',
      body: 'Contenido original',
      tags: ['history'],
      userId: 121,
    }
    const fetchMock = mockFetch((route) => {
      if (route === 'GET /auth/posts/1') {
        return { status: 200, body: originalPost }
      }
      if (route === 'PUT /auth/posts/1') {
        return {
          status: 200,
          body: { ...originalPost, title: 'Título editado' },
        }
      }
      if (route === 'GET /auth/posts') {
        return {
          status: 200,
          body: {
            posts: [{ ...originalPost, reactions: { likes: 0, dislikes: 0 } }],
            total: 251,
            skip: 0,
            limit: 10,
          },
        }
      }
      if (route === 'GET /auth/posts/tag-list') {
        return { status: 200, body: [] }
      }
      return { status: 200, body: TEST_USER }
    })
    const { router } = renderRoute('/posts/1/edit')
    const user = userEvent.setup()

    const titleInput = await screen.findByLabelText('Título')
    expect(titleInput).toHaveValue('Título original')
    await user.clear(titleInput)
    await user.type(titleInput, 'Título editado')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/posts'))
    expect(
      await screen.findByRole('cell', { name: 'Título editado' }),
    ).toBeInTheDocument()

    const updateRequest = fetchMock.mock.calls
      .map(([request]) => request as Request)
      .find((request) => request.method === 'PUT')
    expect(await updateRequest?.json()).toEqual({
      title: 'Título editado',
      body: 'Contenido original',
      tags: ['history'],
    })
  })

  it('rolls back an optimistic edit when the server rejects it', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const originalPost = {
      id: 1,
      title: 'Título original',
      body: 'Contenido original',
      tags: ['history'],
      userId: 121,
    }
    mockFetch((route) => {
      if (route === 'GET /auth/posts/1') {
        return { status: 200, body: originalPost }
      }
      if (route === 'PUT /auth/posts/1') {
        return { status: 500, body: { message: 'Internal error' } }
      }
      if (route === 'GET /auth/posts') {
        return {
          status: 200,
          body: {
            posts: [{ ...originalPost, reactions: { likes: 0, dislikes: 0 } }],
            total: 251,
            skip: 0,
            limit: 10,
          },
        }
      }
      if (route === 'GET /auth/posts/tag-list') {
        return { status: 200, body: [] }
      }
      return { status: 200, body: TEST_USER }
    })
    renderRoute('/posts/1/edit')
    const user = userEvent.setup()

    const titleInput = await screen.findByLabelText('Título')
    await user.clear(titleInput)
    await user.type(titleInput, 'Título editado')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(
      await screen.findByText(
        'El servidor no pudo actualizar la publicación 1. Intente de nuevo.',
      ),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('cell', { name: 'Título original' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('cell', { name: 'Título editado' }),
    ).not.toBeInTheDocument()
  })

  it('returns to the list with an error toast when the post does not exist', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    mockFetch((route) => {
      if (route === 'GET /auth/posts/9999') {
        return {
          status: 404,
          body: { message: "Post with id '9999' not found" },
        }
      }
      if (route === 'GET /auth/posts') {
        return { status: 200, body: EMPTY_POSTS_PAGE }
      }
      if (route === 'GET /auth/posts/tag-list') {
        return { status: 200, body: [] }
      }
      return { status: 200, body: TEST_USER }
    })

    const { router } = renderRoute('/posts/9999/edit')

    expect(
      await screen.findByText('La publicación 9999 no existe.'),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/posts')
  })
})
