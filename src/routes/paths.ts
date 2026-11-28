export const PATHS = {
  login: '/login',
  posts: '/posts',
  newPost: '/posts/new',
  editPost: '/posts/:postId/edit',
} as const

export function getEditPostPath(postId: number) {
  return PATHS.editPost.replace(':postId', String(postId))
}

export interface RedirectState {
  from: string
}
