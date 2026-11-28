import type { ReactNode } from 'react'

interface PostDetailRowProps {
  label: string
  children: ReactNode
}

export default function PostDetailRow({ label, children }: PostDetailRowProps) {
  return (
    <div className="flex flex-column md:flex-row gap-1 md:gap-3">
      <dt className="font-semibold md:w-8rem">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  )
}
