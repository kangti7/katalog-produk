import type { Product } from '../types/product'

const BASE_URL = 'https://dummyjson.com/products'

interface ProductsResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
  }

  if (!response.ok) {
    throw new Error(`Permintaan gagal (HTTP ${response.status} ${response.statusText}).`)
  }

  return (await response.json()) as T
}

/**
 * Seluruh komunikasi dengan DummyJSON dipusatkan di sini.
 *Komponen/halaman hanya memanggil fungsi-fungsi di bawah, bukan fetch langsung.
 */
export const productApi = {
  /** limit=0 mengembalikan seluruh produk; select menghemat ukuran respons. */
  getAll(signal?: AbortSignal): Promise<Product[]> {
    const fields = [
      'id',
      'title',
      'description',
      'category',
      'price',
      'rating',
      'brand',
      'stock',
      'thumbnail',
      'images',
      'tags',
      'sku',
      'discountPercentage',
      'availabilityStatus',
    ].join(',')

    return request<ProductsResponse>(`${BASE_URL}?limit=0&select=${fields}`, signal).then(
      (result) => result.products,
    )
  },

  getById(id: string, signal?: AbortSignal): Promise<Product> {
    return request<Product>(`${BASE_URL}/${encodeURIComponent(id)}`, signal)
  },

  getCategories(signal?: AbortSignal): Promise<string[]> {
    return request<string[]>(`${BASE_URL}/category-list`, signal)
  },
}
