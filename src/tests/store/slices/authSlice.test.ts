import { describe, expect, it } from 'vitest'

import authReducer, {
  logout,
  setCredentials,
} from '../../../store/slices/authSlice'
import { TEST_SESSION } from '../../utils'

describe('authSlice', () => {
  it('stores the token and user on setCredentials', () => {
    const state = authReducer(undefined, setCredentials(TEST_SESSION))

    expect(state).toEqual(TEST_SESSION)
  })

  it('clears the token and user on logout', () => {
    expect(authReducer(TEST_SESSION, logout())).toEqual({
      token: null,
      user: null,
    })
  })
})
