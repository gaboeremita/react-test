import type { KeyboardEvent } from 'react'

import { Chips, type ChipsChangeEvent } from 'primereact/chips'

function normalizeTag(typedText: string) {
  return typedText.replace(/[,\s]+/g, '').toLowerCase()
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
  const updateTags = (tags: string[]) => {
    const normalizedTags = tags.map(normalizeTag).filter(Boolean)
    onChange([...new Set(normalizedTags)])
  }

  const handleChange = (changeEvent: ChipsChangeEvent) => {
    updateTags(changeEvent.value ?? [])
  }

  const handleKeyDown = (keyboardEvent: KeyboardEvent<HTMLInputElement>) => {
    if (keyboardEvent.key !== ' ') return
    keyboardEvent.preventDefault()
    const input = keyboardEvent.currentTarget
    updateTags([...selectedTags, input.value])
    input.value = ''
  }

  return (
    <Chips
      inputId={inputId}
      value={selectedTags}
      separator=","
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={onBlur}
      className="w-full"
    />
  )
}
