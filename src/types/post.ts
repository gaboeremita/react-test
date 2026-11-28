import type { PostsFilter } from './postsFilter'

export interface PostReactions {
  likes: number
  dislikes: number
}

export interface PostSummary {
  id: number
  title: string
  tags: string[]
  reactions: PostReactions
  userId: number
}

export interface PostFormValues {
  title: string
  body: string
  tags: string[]
}

export interface CreatePostRequest extends PostFormValues {
  userId: number
}

export interface CreatedPost extends CreatePostRequest {
  id: number
}

export interface CreatedPostConfirmation {
  temporaryId: number
  serverId: number
}

export interface LocalPost extends PostSummary {
  body: string
  isSaving: boolean
}

export interface PostDetails extends CreatedPost {
  reactions: PostReactions
  views: number
}

export interface PostEdit {
  postId: number
  values: PostFormValues
}

export interface EditedPost extends PostFormValues {
  userId: number
  reactions: PostReactions
}

export interface UpdatePostRequest extends PostEdit {
  userId: number
  reactions: PostReactions
}

export interface SavedPostEdit {
  postId: number
  editedPost: EditedPost
}

export interface PostsPage {
  posts: PostSummary[]
  total: number
  skip: number
  limit: number
}

export interface PostsPageRequest {
  limit: number
  skip: number
  filter: PostsFilter
}
