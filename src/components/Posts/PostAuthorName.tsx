import { Skeleton } from 'primereact/skeleton'

import { useGetUserNameQuery } from '../../services/usersApi'
import { useAppSelector } from '../../store/hooks'
import { selectUserNameById } from '../../store/slices/usersSlice'

interface PostAuthorNameProps {
  userId: number
}

export default function PostAuthorName({ userId }: PostAuthorNameProps) {
  const storedUserName = useAppSelector((state) =>
    selectUserNameById(state, userId),
  )
  const {
    data: fetchedUserName,
    isLoading,
    isError,
  } = useGetUserNameQuery(userId, { skip: storedUserName !== undefined })
  const userName = storedUserName ?? fetchedUserName

  if (isLoading) return <Skeleton width="8rem" />
  if (isError || !userName) return <span>Usuario #{userId}</span>

  return (
    <span>
      {userName.firstName} {userName.lastName}
    </span>
  )
}
