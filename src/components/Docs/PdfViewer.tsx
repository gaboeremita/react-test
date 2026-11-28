import { useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import { Button } from 'primereact/button'
import { Message } from 'primereact/message'
import { ProgressSpinner } from 'primereact/progressspinner'

import PdfViewerToolbar from './PdfViewerToolbar'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

const MINIMUM_ZOOM = 0.5
const MAXIMUM_ZOOM = 2
const ZOOM_STEP = 0.25

interface PdfViewerProps {
  fileUrl: string
  fileName: string
}

export default function PdfViewer({ fileUrl, fileName }: PdfViewerProps) {
  const [pageCount, setPageCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [documentLoadAttempt, setDocumentLoadAttempt] = useState(0)

  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setPageCount(numPages)
    setCurrentPage(1)
  }

  const retryDocumentLoad = () => {
    setPageCount(0)
    setDocumentLoadAttempt((previousAttempt) => previousAttempt + 1)
  }

  return (
    <div>
      <PdfViewerToolbar
        currentPage={currentPage}
        pageCount={pageCount}
        zoomPercentage={Math.round(zoom * 100)}
        canZoomOut={zoom > MINIMUM_ZOOM}
        canZoomIn={zoom < MAXIMUM_ZOOM}
        fileUrl={fileUrl}
        fileName={fileName}
        onPageChange={setCurrentPage}
        onZoomOut={() =>
          setZoom((currentZoom) =>
            Math.max(MINIMUM_ZOOM, currentZoom - ZOOM_STEP),
          )
        }
        onZoomIn={() =>
          setZoom((currentZoom) =>
            Math.min(MAXIMUM_ZOOM, currentZoom + ZOOM_STEP),
          )
        }
      />

      <div className="flex justify-content-center overflow-auto surface-ground border-round p-3">
        <Document
          key={documentLoadAttempt}
          file={fileUrl}
          suspense={false}
          onLoadSuccess={handleDocumentLoadSuccess}
          loading={<ProgressSpinner aria-label="Cargando documento" />}
          error={
            <div className="flex flex-column align-items-center gap-3">
              <Message
                severity="error"
                text="No se pudo cargar el documento."
              />
              <Button
                label="Reintentar"
                icon="pi pi-refresh"
                outlined
                onClick={retryDocumentLoad}
              />
            </div>
          }
        >
          <Page pageNumber={currentPage} scale={zoom} className="shadow-2" />
        </Document>
      </div>
    </div>
  )
}
