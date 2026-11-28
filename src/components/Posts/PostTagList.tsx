import { Tag } from 'primereact/tag'

interface PostTagListProps {
  tags: string[]
}

export default function PostTagList({ tags }: PostTagListProps) {
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <Tag key={tag} value={tag} severity="info" />
      ))}
    </div>
  )
}
