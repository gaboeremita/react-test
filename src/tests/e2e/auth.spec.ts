import { expect, test } from '@playwright/test'

import { E2E_USER, getPostRows, logIn } from './helpers'

test('rejects a wrong password and stays on the login page', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByLabel('Usuario', { exact: true }).fill(E2E_USER.username)
  await page.getByLabel('Contraseña', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()

  await expect(
    page.getByText('Usuario o contraseña incorrectos.'),
  ).toBeVisible()
  await expect(page).toHaveURL('/login')
})

test('logs in, shows the posts and logs out', async ({ page }) => {
  await logIn(page)
  await expect(getPostRows(page)).toHaveCount(10)

  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(page).toHaveURL('/login')

  await page.goto('/posts')
  await expect(page).toHaveURL('/login')
})
