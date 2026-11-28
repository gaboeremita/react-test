import { expect, test } from '@playwright/test'

import { logIn } from './helpers'

test('views, navigates, zooms and downloads the PDF', async ({ page }) => {
  await logIn(page)
  await page.getByRole('link', { name: 'Ayuda' }).click()
  await expect(page).toHaveURL('/docs')

  await expect(page.locator('canvas').first()).toBeVisible()
  await expect(page.getByText('de 5')).toBeVisible()

  await page.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(page.getByLabel('Página', { exact: true })).toHaveValue('2')

  await page.getByRole('button', { name: 'Acercar' }).click()
  await expect(page.getByText('125%')).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar' }).click()
  expect((await download).suggestedFilename()).toBe(
    'dummy-pdf-file-5-pages.pdf',
  )
})
