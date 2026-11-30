import type { ProductFormValues } from '../types/product'

export type FormErrors = Partial<Record<keyof ProductFormValues, string>>

export const EMPTY_FORM: ProductFormValues = {
  title: '',
  category: '',
  price: '',
  rating: '',
  description: '',
  image: '',
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateProductForm(values: ProductFormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.title.trim()) {
    errors.title = 'Nama produk wajib diisi.'
  } else if (values.title.trim().length < 3) {
    errors.title = 'Nama produk minimal 3 karakter.'
  }

  if (!values.category.trim()) {
    errors.category = 'Kategori wajib diisi.'
  }

  const price = Number(values.price)
  if (!values.price.trim()) {
    errors.price = 'Harga wajib diisi.'
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Harga harus berupa angka lebih dari 0.'
  }

  const rating = Number(values.rating)
  if (!values.rating.trim()) {
    errors.rating = 'Rating wajib diisi.'
  } else if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    errors.rating = 'Rating harus berupa angka antara 0 dan 5.'
  }

  if (!values.description.trim()) {
    errors.description = 'Deskripsi wajib diisi.'
  } else if (values.description.trim().length < 10) {
    errors.description = 'Deskripsi minimal 10 karakter.'
  }

  if (values.image.trim() && !isValidUrl(values.image.trim())) {
    errors.image = 'URL gambar harus diawali http:// atau https://.'
  }

  return errors
}
