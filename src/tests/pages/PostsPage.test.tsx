import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { setupStore } from '../../store'
import { AUTH_STORAGE_KEY } from '../../store/slices/authSlice'
import {
  addCreatedPost,
  confirmCreatedPost,
} from '../../store/slices/postsSlice'
import { mockFetch, renderRoute, TEST_SESSION, TEST_USER } from '../utils'

const FIRST_POSTS_PAGE = {
  posts: [
    {
      id: 1,
      title: 'His mother had always taught him',
      tags: ['history', 'american'],
      reactions: { likes: 192, dislikes: 25 },
      userId: 121,
    },
  ],
  total: 251,
  skip: 0,
  limit: 10,
}

function mockPostsApi() {
  return mockFetch((route) => {
    if (route === 'GET /auth/posts' || route === 'GET /auth/posts/search') {
      return { status: 200, body: FIRST_POSTS_PAGE }
    }
    if (route === 'GET /auth/posts/tag-list') {
      return { status: 200, body: ['history', 'american'] }
    }
    if (route === 'DELETE /auth/posts/1') {
      return {
        status: 200,
        body: { ...FIRST_POSTS_PAGE.posts[0], isDeleted: true },
      }
    }
    if (route === 'GET /auth/users/121') {
      return {
        status: 200,
        body: { id: 121, firstName: 'Ava', lastName: 'Harris' },
      }
    }
    return { status: 200, body: TEST_USER }
  })
}

function findRequestUrl(
  fetchMock: ReturnType<typeof mockFetch>,
  pathname: string,
) {
  return fetchMock.mock.calls
    .map(([request]) => new URL((request as Request).url))
    .find((requestUrl) => requestUrl.pathname === pathname)
}

describe('PostsPage', () => {
  it('loads the first page of posts from the API', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const fetchMock = mockPostsApi()

    renderRoute('/posts')

    expect(
      await screen.findByText('His mother had always taught him'),
    ).toBeInTheDocument()
    expect(await screen.findByText('Ava Harris')).toBeInTheDocument()

    const postsRequestUrl = findRequestUrl(fetchMock, '/auth/posts')
    expect(postsRequestUrl?.searchParams.get('limit')).toBe('10')
    expect(postsRequestUrl?.searchParams.get('skip')).toBe('0')
  })

  it('searches posts through the API and among created posts', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const fetchMock = mockPostsApi()
    const store = setupStore()
    store.dispatch(
      addCreatedPost({
        id: -1,
        title: 'A love letter',
        body: 'Created in this browser',
        tags: [],
        userId: TEST_USER.id,
      }),
    )
    store.dispatch(confirmCreatedPost({ temporaryId: -1, serverId: 252 }))
    renderRoute('/posts', store)

    await userEvent
      .setup()
      .type(await screen.findByLabelText('Buscar publicaciones'), 'love')

    await waitFor(() =>
      expect(findRequestUrl(fetchMock, '/auth/posts/search')).toBeDefined(),
    )
    const searchRequestUrl = findRequestUrl(fetchMock, '/auth/posts/search')
    expect(searchRequestUrl?.searchParams.get('q')).toBe('love')
    expect(searchRequestUrl?.searchParams.get('skip')).toBe('0')
    expect(
      await screen.findByRole('cell', { name: 'A love letter' }),
    ).toBeInTheDocument()
  })

  it('deletes a post after confirmation', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    const fetchMock = mockPostsApi()
    renderRoute('/posts')
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Eliminar publicación 1' }),
    )
    expect(
      await screen.findByText(
        '¿Eliminar la publicación «His mother had always taught him»? Esta acción no se puede deshacer.',
      ),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(
      await screen.findByText('Publicación eliminada.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('cell', { name: 'His mother had always taught him' }),
    ).not.toBeInTheDocument()
    const deleteRequest = fetchMock.mock.calls
      .map(([request]) => request as Request)
      .find((request) => request.method === 'DELETE')
    expect(new URL(deleteRequest!.url).pathname).toBe('/auth/posts/1')
  })
})
