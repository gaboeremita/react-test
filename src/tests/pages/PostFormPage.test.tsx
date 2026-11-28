import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { AUTH_STORAGE_KEY } from '../../store/slices/authSlice'
import { mockFetch, renderRoute, TEST_SESSION, TEST_USER } from '../utils'

const EMPTY_POSTS_PAGE = { posts: [], total: 251, skip: 0, limit: 10 }

describe('PostFormPage', () => {
  it('creates a post and shows it in the table', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const fetchMock = mockFetch((route) => {
      if (route === 'POST /auth/posts/add') {
        return {
          status: 201,
          body: {
            id: 252,
            title: 'Mi primera publicación',
            body: 'Contenido de prueba',
            tags: ['react'],
            userId: TEST_USER.id,
          },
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
})
