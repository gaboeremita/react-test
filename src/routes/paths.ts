export const PATHS = {
  login: '/login',
  posts: '/posts',
  newPost: '/posts/new',
  postDetails: '/posts/:postId',
  editPost: '/posts/:postId/edit',
  docs: '/docs',
} as const

export function getPostDetailsPath(postId: number) {
  return PATHS.postDetails.replace(':postId', String(postId))
}

export function getEditPostPath(postId: number) {
  return PATHS.editPost.replace(':postId', String(postId))
}

export interface RedirectState {
  from: string
}
