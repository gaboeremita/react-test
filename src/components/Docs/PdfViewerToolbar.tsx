import type { FocusEvent, KeyboardEvent } from 'react'

import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Toolbar } from 'primereact/toolbar'

interface PdfViewerToolbarProps {
  currentPage: number
  pageCount: number
  zoomPercentage: number
  canZoomOut: boolean
  canZoomIn: boolean
  fileUrl: string
  fileName: string
  onPageChange: (pageNumber: number) => void
  onZoomOut: () => void
  onZoomIn: () => void
}

export default function PdfViewerToolbar({
  currentPage,
  pageCount,
  zoomPercentage,
  canZoomOut,
  canZoomIn,
  fileUrl,
  fileName,
  onPageChange,
  onZoomOut,
  onZoomIn,
}: PdfViewerToolbarProps) {
  const commitTypedPage = (pageInput: HTMLInputElement) => {
    const typedPage = Number(pageInput.value)
    const isValidPage =
      Number.isInteger(typedPage) && typedPage >= 1 && typedPage <= pageCount
    if (isValidPage) {
      onPageChange(typedPage)
    } else {
      pageInput.value = String(currentPage)
    }
  }

  const handlePageInputKeyDown = (
    keyboardEvent: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (keyboardEvent.key === 'Enter')
      commitTypedPage(keyboardEvent.currentTarget)
  }

  const handlePageInputBlur = (focusEvent: FocusEvent<HTMLInputElement>) => {
    commitTypedPage(focusEvent.currentTarget)
  }

  const downloadFile = () => {
    const downloadLink = document.createElement('a')
    downloadLink.href = fileUrl
    downloadLink.download = fileName
    downloadLink.click()
  }

  return (
    <Toolbar
      className="mb-3"
      start={
        <div className="flex align-items-center gap-2">
          <Button
            icon="pi pi-chevron-left"
            rounded
            text
            aria-label="Página anterior"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          />
          <label htmlFor="pdf-page-number">Página</label>
          <InputText
            key={currentPage}
            id="pdf-page-number"
            defaultValue={String(currentPage)}
            inputMode="numeric"
            className="w-4rem text-center"
            disabled={pageCount === 0}
            onKeyDown={handlePageInputKeyDown}
            onBlur={handlePageInputBlur}
          />
          <span>de {pageCount}</span>
          <Button
            icon="pi pi-chevron-right"
            rounded
            text
            aria-label="Página siguiente"
            disabled={currentPage >= pageCount}
            onClick={() => onPageChange(currentPage + 1)}
          />
        </div>
      }
      center={
        <div className="flex align-items-center gap-2">
          <Button
            icon="pi pi-search-minus"
            rounded
            text
            aria-label="Alejar"
            disabled={!canZoomOut}
            onClick={onZoomOut}
          />
          <span aria-live="polite" className="w-4rem text-center">
            {zoomPercentage}%
          </span>
          <Button
            icon="pi pi-search-plus"
            rounded
            text
            aria-label="Acercar"
            disabled={!canZoomIn}
            onClick={onZoomIn}
          />
        </div>
      }
      end={
        <Button
          label="Descargar"
          icon="pi pi-download"
          outlined
          onClick={downloadFile}
        />
      }
    />
  )
}
