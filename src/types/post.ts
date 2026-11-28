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
