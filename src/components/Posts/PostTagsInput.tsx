import { useRef, useState, type KeyboardEvent } from 'react'

import {
  AutoComplete,
  type AutoCompleteChangeEvent,
  type AutoCompleteCompleteEvent,
} from 'primereact/autocomplete'

import { useGetPostTagsQuery } from '../../services/postsApi'

const TAG_SEPARATOR_KEYS = new Set([',', ' ', 'Enter'])
const MAX_TAG_SUGGESTIONS = 10

function normalizeTag(typedText: string) {
  return typedText.replace(/[,\s]+/g, '').toLowerCase()
}

function getHighlightedSuggestion(input: HTMLInputElement) {
  const suggestionsListId = input.getAttribute('aria-controls')
  if (!suggestionsListId) return null
  const highlightedOption = document
    .getElementById(suggestionsListId)
    ?.querySelector('[data-p-highlight="true"]')
  return highlightedOption?.textContent ?? null
}

interface PostTagsInputProps {
  inputId: string
  value: string[]
  onChange: (tags: string[]) => void
  onBlur: () => void
}

export default function PostTagsInput({
  inputId,
  value: selectedTags,
  onChange,
  onBlur,
}: PostTagsInputProps) {
  const { data: availableTags = [] } = useGetPostTagsQuery()
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const handleKeyDownCapture = (
    keyboardEvent: KeyboardEvent<HTMLDivElement>,
  ) => {
    const input = inputRef.current
    if (!input || !TAG_SEPARATOR_KEYS.has(keyboardEvent.key)) return

    keyboardEvent.preventDefault()
    keyboardEvent.stopPropagation()

    const newTag = normalizeTag(getHighlightedSuggestion(input) ?? input.value)
    input.value = ''
    setTagSuggestions([])
    if (newTag && !selectedTags.includes(newTag)) {
      onChange([...selectedTags, newTag])
    }
  }

  const handleComplete = (completeEvent: AutoCompleteCompleteEvent) => {
    const searchText = normalizeTag(completeEvent.query)
    if (!searchText || !inputRef.current?.value.trim()) {
      setTagSuggestions([])
      return
    }
    setTagSuggestions(
      availableTags
        .filter(
          (tag) => tag.includes(searchText) && !selectedTags.includes(tag),
        )
        .slice(0, MAX_TAG_SUGGESTIONS),
    )
  }

  const handleChange = (changeEvent: AutoCompleteChangeEvent<string[]>) => {
    onChange([...new Set(changeEvent.value ?? [])])
  }

  return (
    <div onKeyDownCapture={handleKeyDownCapture}>
      <AutoComplete
        inputId={inputId}
        inputRef={inputRef}
        multiple
        value={selectedTags}
        suggestions={tagSuggestions}
        completeMethod={handleComplete}
        onChange={handleChange}
        onBlur={onBlur}
        className="w-full"
      />
    </div>
  )
}
