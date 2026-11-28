import PostsFilters from '../components/Posts/PostsFilters'
import PostsTable from '../components/Posts/PostsTable'

export default function PostsPage() {
  return (
    <>
      <h1 className="mt-0">Publicaciones</h1>
      <PostsFilters />
      <PostsTable />
    </>
  )
}
