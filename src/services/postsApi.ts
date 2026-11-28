import type { RootState } from '../store'
import {
  discardEditedPost,
  markPostDeleted,
  restoreDeletedPost,
  saveEditedPost,
} from '../store/slices/postsSlice'
import { showToast } from '../store/slices/uiSlice'
import type {
  CreatedPost,
  CreatePostRequest,
  PostDetails,
  PostEdit,
  PostsPage,
  PostsPageRequest,
} from '../types/post'
import type { PostsFilter } from '../types/postsFilter'
import { getApiErrorKind, getQueryRejectionError } from '../utils/apiErrors'
import {
  getPostDeleteFailureMessage,
  getPostUpdateFailureMessage,
} from '../utils/postErrorMessages'
import { api } from './api'

const POST_SUMMARY_FIELDS = 'title,tags,reactions,userId'
const POST_DETAILS_FIELDS = 'title,body,tags,reactions,views,userId'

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
    getPost: builder.query<PostDetails, number>({
      query: (postId) => ({
        url: `/posts/${postId}`,
        params: { select: POST_DETAILS_FIELDS },
      }),
    }),
    updatePost: builder.mutation<PostDetails, PostEdit>({
      query: ({ postId, values }) => ({
        url: `/posts/${postId}`,
        method: 'PUT',
        body: values,
      }),
      async onQueryStarted(
        { postId, values },
        { dispatch, getState, queryFulfilled },
      ) {
        const previousEdit = (getState() as RootState).posts.editedPosts[postId]
        dispatch(saveEditedPost({ postId, values }))

        try {
          await queryFulfilled
          dispatch(
            showToast({
              severity: 'success',
              summary: 'Publicación actualizada.',
            }),
          )
        } catch (rejection) {
          dispatch(
            previousEdit
              ? saveEditedPost({ postId, values: previousEdit })
              : discardEditedPost(postId),
          )
          const failureMessage = getPostUpdateFailureMessage(
            postId,
            getQueryRejectionError(rejection),
          )
          if (failureMessage) {
            dispatch(showToast({ severity: 'error', summary: failureMessage }))
          }
        }
      },
    }),
    deletePost: builder.mutation<PostDetails, number>({
      query: (postId) => ({
        url: `/posts/${postId}`,
        method: 'DELETE',
      }),
      async onQueryStarted(postId, { dispatch, getState, queryFulfilled }) {
        const previousEdit = (getState() as RootState).posts.editedPosts[postId]
        dispatch(markPostDeleted(postId))

        try {
          await queryFulfilled
          dispatch(
            showToast({
              severity: 'success',
              summary: 'Publicación eliminada.',
            }),
          )
        } catch (rejection) {
          const error = getQueryRejectionError(rejection)
          const postNoLongerExists = getApiErrorKind(error) === 'notFound'
          if (!postNoLongerExists) {
            dispatch(restoreDeletedPost(postId))
            if (previousEdit) {
              dispatch(saveEditedPost({ postId, values: previousEdit }))
            }
          }
          const failureMessage = getPostDeleteFailureMessage(postId, error)
          if (failureMessage) {
            dispatch(showToast({ severity: 'error', summary: failureMessage }))
          }
        }
      },
    }),
  }),
})

export const {
  useGetPostsQuery,
  useGetPostTagsQuery,
  useCreatePostMutation,
  useGetPostQuery,
  useUpdatePostMutation,
  useDeletePostMutation,
} = postsApi
