import { Skeleton } from 'primereact/skeleton'

const FIELD_SKELETONS = [
  { label: 'Título', height: '2.75rem' },
  { label: 'Contenido', height: '9rem' },
  { label: 'Tags', height: '2.75rem' },
]

export default function PostFormSkeleton() {
  return (
    <div className="flex flex-column gap-3" aria-busy="true">
      {FIELD_SKELETONS.map(({ label, height }) => (
        <div key={label} className="flex flex-column gap-2">
          <span>{label}</span>
          <Skeleton height={height} aria-hidden="true" />
        </div>
      ))}
      <div className="flex justify-content-end gap-2" aria-hidden="true">
        <Skeleton width="7rem" height="2.75rem" />
        <Skeleton width="7rem" height="2.75rem" />
      </div>
    </div>
  )
}
