import { Skeleton } from 'primereact/skeleton'

import { useGetUserNameQuery } from '../../services/usersApi'

interface PostAuthorNameProps {
  userId: number
}

export default function PostAuthorName({ userId }: PostAuthorNameProps) {
  const { data: userName, isLoading, isError } = useGetUserNameQuery(userId)

  if (isLoading) return <Skeleton width="8rem" />
  if (isError || !userName) return <span>Usuario #{userId}</span>

  return (
    <span>
      {userName.firstName} {userName.lastName}
    </span>
  )
}
