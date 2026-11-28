import type {
  CreatedPost,
  CreatePostRequest,
  PostsPage,
  PostsPageRequest,
} from '../types/post'
import type { PostsFilter } from '../types/postsFilter'
import { api } from './api'

const POST_SUMMARY_FIELDS = 'title,tags,reactions,userId'

function getFilterRequest(filter: PostsFilter) {
  switch (filter.kind) {
    case 'search':
      return { url: '/posts/search', filterParams: { q: filter.searchText } }
    case 'user':
      return { url: `/posts/user/${filter.userId}`, filterParams: {} }
    case 'tag':
      return {
        url: `/posts/tag/${encodeURIComponent(filter.tag)}`,
        filterParams: {},
      }
    case 'none':
      return { url: '/posts', filterParams: {} }
  }
}

export const postsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPosts: builder.query<PostsPage, PostsPageRequest>({
      query: ({ limit, skip, filter }) => {
        const { url, filterParams } = getFilterRequest(filter)
        return {
          url,
          params: { ...filterParams, limit, skip, select: POST_SUMMARY_FIELDS },
        }
      },
    }),
    getPostTags: builder.query<string[], void>({
      query: () => '/posts/tag-list',
    }),
    createPost: builder.mutation<CreatedPost, CreatePostRequest>({
      query: (newPost) => ({
        url: '/posts/add',
        method: 'POST',
        body: newPost,
      }),
    }),
  }),
})

export const { useGetPostsQuery, useGetPostTagsQuery, useCreatePostMutation } =
  postsApi
