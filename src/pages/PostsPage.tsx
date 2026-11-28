import { useState } from 'react'

import PostsFilters from '../components/Posts/PostsFilters'
import PostsTable from '../components/Posts/PostsTable'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  selectPostsActiveFilter,
  setActiveFilter,
} from '../store/slices/postsSlice'

export default function PostsPage() {
  const dispatch = useAppDispatch()
  const activeFilter = useAppSelector(selectPostsActiveFilter)

  const [searchText, setSearchText] = useState(
    activeFilter.kind === 'search' ? activeFilter.searchText : '',
  )
  const [filterShownInSearch, setFilterShownInSearch] = useState(activeFilter)
  if (activeFilter !== filterShownInSearch) {
    setFilterShownInSearch(activeFilter)
    if (activeFilter.kind !== 'search') setSearchText('')
  }

  const handleSearchTextChange = (typedText: string) => {
    setSearchText(typedText)
    if (!typedText.trim() && activeFilter.kind === 'search') {
      dispatch(setActiveFilter({ kind: 'none' }))
    }
  }

  return (
    <>
      <h1 className="mt-0">Publicaciones</h1>
      <PostsFilters
        searchText={searchText}
        onSearchTextChange={handleSearchTextChange}
      />
      <PostsTable searchText={searchText} />
    </>
  )
}
