import type { Page, Route } from '@playwright/test'

const TITLES = [
  'Laptop Alpha',
  'Phone Beta',
  'Laptop Gamma',
  'Phone Delta',
  'Laptop Epsilon',
  'Phone Zeta',
  'Laptop Eta',
  'Phone Theta',
  'Laptop Iota',
  'Phone Kappa',
  'Laptop Lambda',
  'Phone Mu',
  'Laptop Nu',
  'Phone Xi',
]

/** 14 produk determinan: cukup untuk pagination 12 item per halaman. */
export const mockProducts = TITLES.map((title, index) => ({
  id: index + 1,
  title,
  description: `Deskripsi lengkap untuk ${title} yang cukup panjang untuk dibaca.`,
  category: index % 2 === 0 ? 'laptops' : 'smartphones',
  price: (index + 1) * 10,
  rating: (index % 5) + 1,
  brand: 'MockBrand',
  stock: 10,
  thumbnail: '/favicon.svg',
  images: ['/favicon.svg'],
  tags: ['mock'],
  sku: `SKU-${index + 1}`,
  discountPercentage: 0,
  availabilityStatus: 'In Stock',
}))

export interface ApiMock {
  setFailList: (value: boolean) => void
}

/** Satu route menangani seluruh endpoint DummyJSON yang dipakai aplikasi. */
export async function mockProductsApi(page: Page): Promise<ApiMock> {
  let failList = false

  await page.route(/dummyjson\.com\/products/, async (route: Route) => {
    const url = new URL(route.request().url())
    const json = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      })

    if (url.pathname === '/products/category-list') {
      return json(['laptops', 'smartphones'])
    }

    const detail = url.pathname.match(/\/products\/(\d+)$/)
    if (detail) {
      const product = mockProducts.find((item) => item.id === Number(detail[1]))
      return product ? json(product) : json({ message: 'Produk tidak ditemukan' }, 404)
    }

    if (failList) return json({ message: 'Server tidak tersedia' }, 500)

    return json({ products: mockProducts, total: mockProducts.length, skip: 0, limit: 0 })
  })

  return {
    setFailList(value: boolean) {
      failList = value
    },
  }
}
