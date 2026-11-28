import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { AUTH_STORAGE_KEY } from '../../store/slices/authSlice'
import { mockFetch, renderRoute, TEST_USER } from '../utils'

async function submitLogin(username: string, password: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Usuario'), username)
  await user.type(screen.getByLabelText('Contraseña'), password)
  await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('LoginPage', () => {
  it('stores the token and redirects after a successful login', async () => {
    mockFetch((route) =>
      route === 'POST /auth/login'
        ? {
            status: 200,
            body: { ...TEST_USER, accessToken: 'abc', refreshToken: 'def' },
          }
        : { status: 200, body: TEST_USER },
    )
    const { store, router } = renderRoute('/login')

    await submitLogin('emilys', 'emilyspass')

    await waitFor(() => expect(router.state.location.pathname).toBe('/posts'))
    expect(store.getState().auth.token).toBe('abc')
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).not.toBeNull()
  })

  it('shows an error and stores nothing when the credentials are wrong', async () => {
    mockFetch(() => ({
      status: 400,
      body: { message: 'Invalid credentials' },
    }))
    const { store } = renderRoute('/login')

    await submitLogin('emilys', 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Usuario o contraseña incorrectos.',
    )
    expect(store.getState().auth.token).toBeNull()
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull()
  })
})
