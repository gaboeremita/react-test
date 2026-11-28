export const PATHS = {
  login: '/login',
  posts: '/posts',
  newPost: '/posts/new',
} as const

export interface RedirectState {
  from: string
}
