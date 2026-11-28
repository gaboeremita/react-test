export const PATHS = {
  login: '/login',
  posts: '/posts',
} as const

export interface RedirectState {
  from: string
}
