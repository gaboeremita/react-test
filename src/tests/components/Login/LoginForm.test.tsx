import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import LoginForm from '../../../components/Login/LoginForm'

describe('LoginForm', () => {
  it('shows required errors and does not submit when fields are empty', async () => {
    const onSubmit = vi.fn()
    render(<LoginForm onSubmit={onSubmit} />)

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByText('Ingrese su usuario')).toBeInTheDocument()
    expect(screen.getByText('Ingrese su contraseña')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
