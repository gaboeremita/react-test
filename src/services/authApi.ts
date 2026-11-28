import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  LoginResponse,
} from '../types/auth'
import { api } from './api'

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthSession, LoginCredentials>({
      query: (credentials) => ({
        url: '/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: ({
        accessToken,
        id,
        username,
        email,
        firstName,
        lastName,
        image,
      }: LoginResponse) => ({
        token: accessToken,
        user: { id, username, email, firstName, lastName, image },
      }),
    }),
    getMe: build.query<AuthUser, void>({
      query: () => '/me',
    }),
  }),
})

export const { useLoginMutation, useGetMeQuery } = authApi
