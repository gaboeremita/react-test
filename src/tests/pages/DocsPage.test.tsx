import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useRef, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { AUTH_STORAGE_KEY } from '../../store/slices/authSlice'
import { mockFetch, renderRoute, TEST_SESSION, TEST_USER } from '../utils'

const FAKE_DOCUMENT_PAGE_COUNT = 5

vi.mock('react-pdf', () => ({
  pdfjs: { GlobalWorkerOptions: {} },
  Document: ({
    children,
    onLoadSuccess,
  }: {
    children: ReactNode
    onLoadSuccess: (document: { numPages: number }) => void
  }) => {
    const hasReportedLoadRef = useRef(false)
    useEffect(() => {
      if (hasReportedLoadRef.current) return
      hasReportedLoadRef.current = true
      onLoadSuccess({ numPages: FAKE_DOCUMENT_PAGE_COUNT })
    }, [onLoadSuccess])
    return <div>{children}</div>
  },
  Page: ({ pageNumber, scale }: { pageNumber: number; scale: number }) => (
    <div data-testid="pdf-page">{`Página ${pageNumber} a escala ${scale}`}</div>
  ),
}))

describe('DocsPage', () => {
  it('loads the PDF, navigates between pages and zooms', async () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(TEST_SESSION))
    mockFetch(() => ({ status: 200, body: TEST_USER }))
    renderRoute('/docs')
    const user = userEvent.setup()

    const renderedPage = await screen.findByTestId('pdf-page')
    expect(renderedPage).toHaveTextContent('Página 1 a escala 1')
    expect(
      await screen.findByText(`de ${FAKE_DOCUMENT_PAGE_COUNT}`),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(renderedPage).toHaveTextContent('Página 2 a escala 1')

    const pageInput = screen.getByLabelText('Página')
    await user.clear(pageInput)
    await user.type(pageInput, '5{enter}')
    expect(screen.getByTestId('pdf-page')).toHaveTextContent('Página 5')
    expect(
      screen.getByRole('button', { name: 'Página siguiente' }),
    ).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Acercar' }))
    expect(screen.getByTestId('pdf-page')).toHaveTextContent('escala 1.25')
    expect(screen.getByText('125%')).toBeInTheDocument()

    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    await user.click(screen.getByRole('button', { name: 'Descargar' }))
    const clickedDownloadLink = anchorClick.mock
      .contexts[0] as HTMLAnchorElement
    expect(clickedDownloadLink).toHaveAttribute(
      'href',
      '/docs/dummy-pdf-file-5-pages.pdf',
    )
    expect(clickedDownloadLink).toHaveAttribute(
      'download',
      'dummy-pdf-file-5-pages.pdf',
    )
    anchorClick.mockRestore()
  })
})
