import { expect, test } from '@playwright/test'
import { mockProductsApi, mockProducts } from './helpers/api'

const nav = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Navigasi utama' })

test('navigasi Beranda -> Katalog tanpa full page reload', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/')
  await page.evaluate(() => {
    ;(window as unknown as { __alive?: boolean }).__alive = true
  })

  await nav(page).getByRole('link', { name: 'Katalog' }).click()
  await expect(page).toHaveURL(/\/katalog$/)

  const alive = await page.evaluate(() => (window as unknown as { __alive?: boolean }).__alive)
  expect(alive).toBe(true)
})

test('search ter-debounce ke URL dan menyaring kartu', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/katalog')

  await page.getByLabel('Cari produk').fill('Alpha')
  await expect(page).toHaveURL(/search=Alpha/)
  await expect(page.locator('article h3 a')).toHaveCount(1)
  await expect(page.locator('article h3 a').first()).toHaveText('Laptop Alpha')
})

test('filter, sorting, pagination, dan reset tersinkron dengan URL', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/katalog')

  await expect(page.getByText('14 produk ditemukan')).toBeVisible()
  await expect(page.locator('article')).toHaveCount(12)

  await page.getByRole('button', { name: '2', exact: true }).click()
  await expect(page).toHaveURL(/page=2/)
  await expect(page.locator('article')).toHaveCount(2)

  await page.getByLabel('Kategori').selectOption('laptops')
  await expect(page).not.toHaveURL(/page=/)
  await expect(page.getByText('7 produk ditemukan')).toBeVisible()

  await page.getByLabel('Urutkan').selectOption('price-asc')
  await expect(page).toHaveURL(/sort=price-asc/)
  await expect(page.locator('article h3 a').first()).toHaveText('Laptop Alpha')

  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page).toHaveURL(/\/katalog$/)
  await expect(page.locator('article')).toHaveCount(12)
})

test('halaman detail dinamis memakai id dari URL dan back menjaga filter', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/katalog')

  await page.getByLabel('Cari produk').fill('Alpha')
  await expect(page).toHaveURL(/search=Alpha/)
  await page.locator('article h3 a').first().click()

  await expect(page).toHaveURL(/\/katalog\/1$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Laptop Alpha')
  await expect(page.getByText(mockProducts[0].description)).toBeVisible()

  await page.goBack()
  await expect(page).toHaveURL(/search=Alpha/)
})

test('form validasi, produk lokal masuk katalog/favorit, dan persist setelah reload', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/tambah')

  await page.getByRole('button', { name: 'Simpan ke Katalog' }).click()
  await expect(page.getByText('Nama produk wajib diisi.')).toBeVisible()
  await expect(page.getByText('Harga wajib diisi.')).toBeVisible()
  await expect(page.getByText('Rating wajib diisi.')).toBeVisible()
  await expect(page.getByText('Deskripsi wajib diisi.')).toBeVisible()

  await page.getByLabel(/Nama Produk/).fill('ab')
  await expect(page.getByText('Nama produk minimal 3 karakter.')).toBeVisible()
  await page.getByLabel(/Harga/).fill('abc')
  await expect(page.getByText('Harga harus berupa angka lebih dari 0.')).toBeVisible()
  await page.getByLabel(/Rating/).fill('9')
  await expect(page.getByText('Rating harus berupa angka antara 0 dan 5.')).toBeVisible()

  await page.getByLabel(/Nama Produk/).fill('Produk E2E')
  await page.getByLabel(/Kategori/).fill('laptops')
  await page.getByLabel(/Harga/).fill('12.5')
  await page.getByLabel(/Rating/).fill('4.2')
  await page.getByLabel(/Deskripsi/).fill('Deskripsi produk test yang cukup panjang.')
  await page.getByRole('button', { name: 'Simpan ke Katalog' }).click()

  await expect(page).toHaveURL(/\/katalog\/local-/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produk E2E')
  await expect(page.getByText('Produk Lokal')).toBeVisible()

  await page.goto('/katalog')
  await expect(page.locator('article h3 a').first()).toHaveText('Produk E2E')

  const card = page.locator('article').filter({ hasText: 'Produk E2E' })
  await card.getByTitle('Tambahkan ke favorit').click()
  await expect(nav(page).getByRole('link', { name: /Favorit/ })).toContainText('1')

  await nav(page).getByRole('link', { name: /Favorit/ }).click()
  await expect(page).toHaveURL(/\/favorit$/)
  await expect(page.locator('article h3 a').first()).toHaveText('Produk E2E')

  await page.reload()
  await expect(page.locator('article h3 a').first()).toHaveText('Produk E2E')
})

test('toggle tema gelap tersimpan setelah reload', async ({ page }) => {
  await mockProductsApi(page)
  await page.goto('/')

  await page.getByRole('button', { name: /Mode gelap/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: /Mode terang/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test.describe('tampilan mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('menu hamburger membuka dan menutup navigasi', async ({ page }) => {
    await mockProductsApi(page)
    await page.goto('/')

    const menu = page.getByRole('button', { name: 'Buka menu' })
    await expect(menu).toBeVisible()
    await menu.click()

    const katalogLink = nav(page).getByRole('link', { name: 'Katalog' })
    await expect(katalogLink).toBeVisible()
    await katalogLink.click()

    await expect(page).toHaveURL(/\/katalog$/)
    await expect(page.getByRole('button', { name: 'Buka menu' })).toBeVisible()
  })
})

test('error API menampilkan retry dan produk lokal tetap tampil', async ({ page }) => {
  const api = await mockProductsApi(page)

  await page.goto('/tambah')
  await page.getByLabel(/Nama Produk/).fill('Produk Offline')
  await page.getByLabel(/Kategori/).fill('laptops')
  await page.getByLabel(/Harga/).fill('19.99')
  await page.getByLabel(/Rating/).fill('4')
  await page.getByLabel(/Deskripsi/).fill('Produk lokal yang tetap tampil saat API gagal.')
  await page.getByRole('button', { name: 'Simpan ke Katalog' }).click()
  await expect(page).toHaveURL(/\/katalog\/local-/)

  api.setFailList(true)
  await page.goto('/katalog')

  await expect(page.getByRole('alert')).toContainText('Gagal memuat data')
  await expect(page.getByText(/API sedang tidak tersedia/)).toBeVisible()
  await expect(page.locator('article h3 a').first()).toHaveText('Produk Offline')

  api.setFailList(false)
  await page.getByRole('button', { name: 'Coba Lagi' }).click()

  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('article')).toHaveCount(12)
  await expect(page.locator('article h3 a').first()).toHaveText('Produk Offline')
})
