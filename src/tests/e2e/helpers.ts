import { expect, type Page } from '@playwright/test'

export const E2E_USER = { username: 'emilys', password: 'emilyspass' }

export async function logIn(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Usuario', { exact: true }).fill(E2E_USER.username)
  await page.getByLabel('Contraseña', { exact: true }).fill(E2E_USER.password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL('/posts')
}

export function getPostRows(page: Page) {
  return page.getByRole('table').locator('tbody tr')
}
