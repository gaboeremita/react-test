import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Button } from 'primereact/button'
import {
  Dropdown,
  type DropdownChangeEvent,
  type DropdownFilterEvent,
} from 'primereact/dropdown'
import { IconField } from 'primereact/iconfield'
import { InputIcon } from 'primereact/inputicon'
import { InputText } from 'primereact/inputtext'
import {
  MultiSelect,
  type MultiSelectChangeEvent,
} from 'primereact/multiselect'
import { Toolbar } from 'primereact/toolbar'

import { useDebouncedCallback } from '../../hooks/useDebouncedCallback'
import { PATHS } from '../../routes/paths'
import { useGetPostTagsQuery } from '../../services/postsApi'
import { useSearchUserNamesQuery } from '../../services/usersApi'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  selectPostsActiveFilter,
  setActiveFilter,
} from '../../store/slices/postsSlice'
import type { PostsFilter } from '../../types/postsFilter'
import type { UserName } from '../../types/user'

const SEARCH_DELAY_IN_MILLISECONDS = 400

interface UserOption {
  id: number
  fullName: string
}

function toUserOption(userName: UserName): UserOption {
  return {
    id: userName.id,
    fullName: `${userName.firstName} ${userName.lastName}`,
  }
}

export default function PostsFilters() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const activeFilter = useAppSelector(selectPostsActiveFilter)

  const [searchInputText, setSearchInputText] = useState(
    activeFilter.kind === 'search' ? activeFilter.searchText : '',
  )
  const [userSearchText, setUserSearchText] = useState('')

  const { debouncedCallback: applySearchText, cancel: cancelPendingSearch } =
    useDebouncedCallback((searchText: string) => {
      const trimmedSearchText = searchText.trim()
      if (trimmedSearchText) {
        dispatch(
          setActiveFilter({ kind: 'search', searchText: trimmedSearchText }),
        )
      } else if (activeFilter.kind === 'search') {
        dispatch(setActiveFilter({ kind: 'none' }))
      }
    }, SEARCH_DELAY_IN_MILLISECONDS)

  const {
    debouncedCallback: applyUserSearchText,
    cancel: cancelPendingUserSearch,
  } = useDebouncedCallback(setUserSearchText, SEARCH_DELAY_IN_MILLISECONDS)

  const resetUserSearch = () => {
    cancelPendingUserSearch()
    setUserSearchText('')
  }

  const trimmedUserSearchText = userSearchText.trim()
  const { currentData: matchingUserNames = [], isFetching: isSearchingUsers } =
    useSearchUserNamesQuery(trimmedUserSearchText, {
      skip: !trimmedUserSearchText,
    })
  const { data: postTags = [] } = useGetPostTagsQuery()

  const selectedUserOption: UserOption | null =
    activeFilter.kind === 'user'
      ? { id: activeFilter.userId, fullName: activeFilter.userFullName }
      : null
  const userOptions = matchingUserNames.map(toUserOption)
  if (
    selectedUserOption &&
    !userOptions.some((userOption) => userOption.id === selectedUserOption.id)
  ) {
    userOptions.unshift(selectedUserOption)
  }

  const replaceActiveFilter = (filter: PostsFilter) => {
    cancelPendingSearch()
    setSearchInputText(filter.kind === 'search' ? filter.searchText : '')
    dispatch(setActiveFilter(filter))
  }

  const handleSearchInputChange = (searchText: string) => {
    setSearchInputText(searchText)
    applySearchText(searchText)
  }

  const handleUserChange = (changeEvent: DropdownChangeEvent) => {
    const selectedOption = userOptions.find(
      (userOption) => userOption.id === changeEvent.value,
    )
    replaceActiveFilter(
      selectedOption
        ? {
            kind: 'user',
            userId: selectedOption.id,
            userFullName: selectedOption.fullName,
          }
        : { kind: 'none' },
    )
  }

  const handleTagChange = (changeEvent: MultiSelectChangeEvent) => {
    const [selectedTag] = changeEvent.value as string[]
    replaceActiveFilter(
      selectedTag ? { kind: 'tag', tag: selectedTag } : { kind: 'none' },
    )
  }

  const handleClearFilters = () => {
    resetUserSearch()
    replaceActiveFilter({ kind: 'none' })
  }

  const hasActiveFilter =
    activeFilter.kind !== 'none' || searchInputText.length > 0

  return (
    <Toolbar
      className="mb-3"
      start={
        <div className="flex flex-wrap gap-2">
          <label htmlFor="posts-search" className="p-hidden-accessible">
            Buscar publicaciones
          </label>
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText
              id="posts-search"
              type="search"
              value={searchInputText}
              onChange={(changeEvent) =>
                handleSearchInputChange(changeEvent.target.value)
              }
              placeholder="Buscar publicaciones"
            />
          </IconField>

          <label htmlFor="posts-user-filter" className="p-hidden-accessible">
            Filtrar por usuario
          </label>
          <Dropdown
            inputId="posts-user-filter"
            value={selectedUserOption?.id ?? null}
            options={userOptions}
            optionLabel="fullName"
            optionValue="id"
            onChange={handleUserChange}
            filter
            onFilter={(filterEvent: DropdownFilterEvent) =>
              applyUserSearchText(filterEvent.filter)
            }
            resetFilterOnHide
            onHide={resetUserSearch}
            emptyMessage="Escriba un nombre para buscar."
            emptyFilterMessage={
              isSearchingUsers ? 'Buscando usuarios…' : 'Sin resultados.'
            }
            placeholder="Filtrar por usuario"
            showClear
            className="w-full md:w-15rem"
          />

          <label htmlFor="posts-tag-filter" className="p-hidden-accessible">
            Filtrar por tag
          </label>
          <MultiSelect
            inputId="posts-tag-filter"
            value={activeFilter.kind === 'tag' ? [activeFilter.tag] : []}
            options={postTags}
            onChange={handleTagChange}
            selectionLimit={1}
            showSelectAll={false}
            filter
            display="chip"
            placeholder="Filtrar por tag"
            className="w-full md:w-15rem"
          />
        </div>
      }
      end={
        <div className="flex flex-wrap gap-2">
          <Button
            label="Limpiar filtros"
            icon="pi pi-filter-slash"
            outlined
            onClick={handleClearFilters}
            disabled={!hasActiveFilter}
          />
          <Button
            label="Nueva publicación"
            icon="pi pi-plus"
            onClick={() => navigate(PATHS.newPost)}
          />
        </div>
      }
    />
  )
}
