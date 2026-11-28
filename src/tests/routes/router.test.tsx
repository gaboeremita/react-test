import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderRoute } from '../utils'

describe('routes', () => {
  it('redirects a private page to /login when there is no token', async () => {
    const { router } = renderRoute('/posts')

    expect(
      await screen.findByRole('button', { name: 'Iniciar sesión' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })
})
