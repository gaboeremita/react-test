import { lazy, Suspense } from 'react'

import { ProgressSpinner } from 'primereact/progressspinner'

const DocsPage = lazy(() => import('../pages/DocsPage'))

export default function LazyDocsPage() {
  return (
    <Suspense
      fallback={<ProgressSpinner aria-label="Cargando documentación" />}
    >
      <DocsPage />
    </Suspense>
  )
}
