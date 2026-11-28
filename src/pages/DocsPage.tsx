import PdfViewer from '../components/Docs/PdfViewer'

const HELP_DOCUMENT_FILE_NAME = 'dummy-pdf-file-5-pages.pdf'
const HELP_DOCUMENT_URL = `/docs/${HELP_DOCUMENT_FILE_NAME}`

export default function DocsPage() {
  return (
    <>
      <h1 className="mt-0">Documentación</h1>
      <PdfViewer
        fileUrl={HELP_DOCUMENT_URL}
        fileName={HELP_DOCUMENT_FILE_NAME}
      />
    </>
  )
}
