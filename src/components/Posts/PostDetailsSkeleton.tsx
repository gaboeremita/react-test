import { Card } from 'primereact/card'
import { Skeleton } from 'primereact/skeleton'

import PostDetailRow from './PostDetailRow'

const DETAIL_ROW_LABELS = ['Autor', 'Tags', 'Reacciones', 'Vistas']
const BODY_LINE_WIDTHS = ['100%', '100%', '60%']

interface PostDetailsSkeletonProps {
  className?: string
}

export default function PostDetailsSkeleton({
  className,
}: PostDetailsSkeletonProps) {
  return (
    <Card
      aria-busy="true"
      title={<Skeleton width="60%" height="1.75rem" aria-hidden="true" />}
      className={className}
    >
      <dl className="flex flex-column gap-2 mt-0 mb-4">
        {DETAIL_ROW_LABELS.map((label) => (
          <PostDetailRow key={label} label={label}>
            <Skeleton width="8rem" aria-hidden="true" />
          </PostDetailRow>
        ))}
      </dl>

      <div className="flex flex-column gap-2" aria-hidden="true">
        {BODY_LINE_WIDTHS.map((width, index) => (
          <Skeleton key={index} width={width} />
        ))}
      </div>

      <div
        className="flex flex-wrap justify-content-between gap-2 mt-4"
        aria-hidden="true"
      >
        <Skeleton width="12rem" height="2.5rem" />
        <div className="flex gap-2">
          <Skeleton width="6rem" height="2.5rem" />
          <Skeleton width="6rem" height="2.5rem" />
        </div>
      </div>
    </Card>
  )
}
