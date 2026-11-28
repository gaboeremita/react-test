import { ProgressBar } from 'primereact/progressbar'

import { useAppSelector } from '../store/hooks'
import { selectHasPendingRequests } from '../store/slices/uiSlice'

const LOADING_BAR_HEIGHT = '4px'

export default function LoadingBar() {
  const hasPendingRequests = useAppSelector(selectHasPendingRequests)

  return (
    <div style={{ height: LOADING_BAR_HEIGHT }}>
      {hasPendingRequests && (
        <ProgressBar
          mode="indeterminate"
          aria-label="Cargando"
          className="border-noround"
          style={{ height: LOADING_BAR_HEIGHT }}
        />
      )}
    </div>
  )
}
