import type { UserName } from '../types/user'
import { api } from './api'

const USER_NAME_FIELDS = 'firstName,lastName'
const USER_SEARCH_RESULTS_LIMIT = 10

export const usersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getUserName: builder.query<UserName, number>({
      query: (userId) => ({
        url: `/users/${userId}`,
        params: { select: USER_NAME_FIELDS },
      }),
    }),
    searchUserNames: builder.query<UserName[], string>({
      query: (searchText) => ({
        url: '/users/search',
        params: {
          q: searchText,
          limit: USER_SEARCH_RESULTS_LIMIT,
          select: USER_NAME_FIELDS,
        },
      }),
      transformResponse: (response: { users: UserName[] }) => response.users,
      keepUnusedDataFor: 0,
    }),
  }),
})

export const { useGetUserNameQuery, useSearchUserNamesQuery } = usersApi
