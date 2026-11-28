import { Navigate, type RouteObject } from 'react-router'

import AppLayout from '../layouts/AppLayout'
import LoginPage from '../pages/LoginPage'
import PostDetailPage from '../pages/PostDetailPage'
import PostFormPage from '../pages/PostFormPage'
import PostsPage from '../pages/PostsPage'
import LazyDocsPage from './LazyDocsPage'
import { PATHS } from './paths'
import RequireAuth from './RequireAuth'

export const routes: RouteObject[] = [
  { path: PATHS.login, element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: PATHS.posts, element: <PostsPage /> },
          { path: PATHS.newPost, element: <PostFormPage /> },
          { path: PATHS.postDetails, element: <PostDetailPage /> },
          { path: PATHS.editPost, element: <PostFormPage /> },
          { path: PATHS.docs, element: <LazyDocsPage /> },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to={PATHS.posts} replace /> },
  { path: '*', element: <Navigate to={PATHS.posts} replace /> },
]
