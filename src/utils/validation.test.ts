import { describe, expect, it } from 'vitest'
import type { ProductFormValues } from '../types/product'
import { EMPTY_FORM, validateProductForm } from './validation'

const valid: ProductFormValues = {
  title: 'Kopi Susu Gula Aren',
  category: 'minuman',
  price: '12.5',
  rating: '4.2',
  description: 'Deskripsi produk yang cukup panjang untuk dibaca.',
  image: '',
}

describe('validateProductForm', () => {
  it('menandai semua field wajib yang kosong', () => {
    expect(validateProductForm(EMPTY_FORM)).toMatchObject({
      title: 'Nama produk wajib diisi.',
      category: 'Kategori wajib diisi.',
      price: 'Harga wajib diisi.',
      rating: 'Rating wajib diisi.',
      description: 'Deskripsi wajib diisi.',
    })
  })

  it('memeriksa panjang minimum nama dan deskripsi', () => {
    const errors = validateProductForm({
      ...valid,
      title: 'ab',
      description: 'pendek',
    })
    expect(errors.title).toBe('Nama produk minimal 3 karakter.')
    expect(errors.description).toBe('Deskripsi minimal 10 karakter.')
  })

  it('memeriksa format angka harga dan rentang rating', () => {
    expect(validateProductForm({ ...valid, price: 'abc' }).price).toBe(
      'Harga harus berupa angka lebih dari 0.',
    )
    expect(validateProductForm({ ...valid, price: '0' }).price).toBe(
      'Harga harus berupa angka lebih dari 0.',
    )
    expect(validateProductForm({ ...valid, rating: '9' }).rating).toBe(
      'Rating harus berupa angka antara 0 dan 5.',
    )
  })

  it('menolak URL gambar yang bukan http/https', () => {
    expect(validateProductForm({ ...valid, image: 'gambar.jpg' }).image).toBe(
      'URL gambar harus diawali http:// atau https://.',
    )
  })

  it('menerima input yang valid', () => {
    expect(validateProductForm(valid)).toEqual({})
  })
})
