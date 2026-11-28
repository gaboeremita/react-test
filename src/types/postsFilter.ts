export type PostsFilter =
  | { kind: 'none' }
  | { kind: 'search'; searchText: string }
  | { kind: 'user'; userId: number; userFullName: string }
  | { kind: 'tag'; tag: string }
