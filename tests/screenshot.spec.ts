import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { mockProductsApi } from './helpers/api'

const dir = 'screenshots'
mkdirSync(dir, { recursive: true })

test.beforeEach(async ({ page }) => {
  await mockProductsApi(page)
})

test('01 beranda', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('article')).toHaveCount(4)
  await page.screenshot({ path: `${dir}/01-beranda.png`, fullPage: true })
})

test('02 katalog desktop', async ({ page }) => {
  await page.goto('/katalog')
  await expect(page.locator('article')).toHaveCount(12)
  await page.screenshot({ path: `${dir}/02-katalog.png`, fullPage: true })
})

test('03 detail produk', async ({ page }) => {
  await page.goto('/katalog/1')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Laptop Alpha')
  await page.screenshot({ path: `${dir}/03-detail.png`, fullPage: true })
})

test('04 form tambah produk', async ({ page }) => {
  await page.goto('/tambah')
  await expect(page.getByRole('button', { name: 'Simpan ke Katalog' })).toBeVisible()
  await page.screenshot({ path: `${dir}/04-form.png`, fullPage: true })
})

test('05 favorit', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    localStorage.setItem(
      'katalog-produk:v1',
      JSON.stringify({ favorites: ['1', '2'], localItems: [], theme: 'light' }),
    )
  })
  await page.goto('/favorit')
  await expect(page.locator('article')).toHaveCount(2)
  await page.screenshot({ path: `${dir}/05-favorit.png`, fullPage: true })
})

test('06 mode gelap', async ({ page }) => {
  await page.goto('/katalog')
  await page.getByRole('button', { name: /Mode gelap/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.screenshot({ path: `${dir}/06-gelap.png`, fullPage: true })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('07 katalog mobile', async ({ page }) => {
    await page.goto('/katalog')
    await expect(page.locator('article')).toHaveCount(12)
    await page.screenshot({ path: `${dir}/07-mobile-katalog.png`, fullPage: true })
  })

  test('08 menu mobile terbuka', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Buka menu' }).click()
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Katalog' })).toBeVisible()
    await page.screenshot({ path: `${dir}/08-mobile-menu.png`, fullPage: true })
  })
})
