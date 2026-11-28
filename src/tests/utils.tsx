import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { vi } from 'vitest'

import { routes } from '../routes/router'
import { setupStore } from '../store'

export function renderRoute(path: string, store = setupStore()) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )
  return { store, router }
}

export interface MockResponse {
  status: number
  body: unknown
}

export function mockFetch(
  handler: (route: string) => MockResponse | Promise<MockResponse>,
) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const request = input instanceof Request ? input : new Request(input)
    const { status, body } = await handler(
      `${request.method} ${new URL(request.url).pathname}`,
    )
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export const TEST_USER = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  image: 'https://dummyjson.com/icon/emilys/128',
}

export const TEST_SESSION = { token: 'test-token', user: TEST_USER }
