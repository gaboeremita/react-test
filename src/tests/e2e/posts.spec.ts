import { expect, test } from '@playwright/test'

import { getPostRows, logIn } from './helpers'

test.beforeEach(async ({ page }) => {
  await logIn(page)
})

test('searches and paginates the posts table', async ({ page }) => {
  const firstIdCell = getPostRows(page).first().getByRole('cell').first()
  await expect(firstIdCell).toHaveText('1')

  await page.getByRole('button', { name: 'Siguiente Página' }).click()
  await expect(firstIdCell).toHaveText('11')

  const searchResponse = page.waitForResponse((response) =>
    response.url().includes('/auth/posts/search?q=love'),
  )
  await page.getByLabel('Buscar publicaciones').fill('love')
  await searchResponse
  await expect(firstIdCell).not.toHaveText('11')
  await expect(getPostRows(page).first()).not.toHaveText(
    'No hay publicaciones.',
  )
})

test('creates a post and deletes it', async ({ page }) => {
  const postTitle = `Publicación E2E ${Date.now()}`

  await page.getByRole('button', { name: 'Nueva publicación' }).click()
  await page.getByLabel('Título').fill(postTitle)
  await page.getByLabel('Contenido').fill('Contenido creado por la prueba E2E')
  await page.getByLabel('Tags').fill('e2e')
  await page.getByLabel('Tags').press('Enter')
  await page.getByRole('button', { name: 'Guardar' }).click()

  await expect(page.getByText('Publicación creada.')).toBeVisible()
  const createdPostRow = getPostRows(page).first()
  await expect(createdPostRow).toContainText(postTitle)
  await expect(createdPostRow.getByRole('cell').first()).toHaveText('252')

  await page.getByRole('button', { name: 'Eliminar publicación 252' }).click()
  await page
    .getByRole('dialog', { name: 'Eliminar publicación' })
    .getByRole('button', { name: 'Eliminar' })
    .click()

  await expect(page.getByText('Publicación eliminada.')).toBeVisible()
  await expect(page.getByRole('cell', { name: postTitle })).toHaveCount(0)
})
