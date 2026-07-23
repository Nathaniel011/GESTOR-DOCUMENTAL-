import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('landing muestra marca GEDOC', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('GEDOC', { exact: true }).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: /Gestión documental/i })).toBeVisible()
})

test('landing sin violaciones WCAG graves', async ({ page }) => {
  await page.goto('/')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations).toEqual([])
})
