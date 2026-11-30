import type { ProductInput, ProductFormValues } from '../types/product'

export const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
      '<rect width="400" height="400" fill="#e8ecf4"/>' +
      '<circle cx="200" cy="165" r="52" fill="#b9c3d6"/>' +
      '<path d="M90 330c22-62 62-93 110-93s88 31 110 93" fill="#b9c3d6"/>' +
      '</svg>',
  )

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value)
}

export function formatRating(value: number): string {
  return value.toFixed(1)
}

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function toProductInput(values: ProductFormValues): ProductInput {
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    price: Number(values.price),
    rating: Number(values.rating),
    description: values.description.trim(),
    image: values.image.trim() || PLACEHOLDER_IMAGE,
  }
}
