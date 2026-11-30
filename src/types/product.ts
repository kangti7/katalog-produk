export interface Review {
  rating: number
  comment: string
  date: string
  reviewerName: string
  reviewerEmail: string
}

export interface Product {
  id: number | string
  title: string
  description: string
  category: string
  price: number
  rating: number
  brand?: string
  stock?: number
  thumbnail: string
  images: string[]
  tags?: string[]
  sku?: string
  discountPercentage?: number
  availabilityStatus?: string
  warrantyInformation?: string
  shippingInformation?: string
  returnPolicy?: string
  minimumOrderQuantity?: number
  reviews?: Review[]
  isLocal?: boolean
}

export interface ProductInput {
  title: string
  category: string
  price: number
  rating: number
  description: string
  image: string
}

/** Nilai input form selalu berupa string agar kontrol input tetap terkontrol. */
export interface ProductFormValues {
  title: string
  category: string
  price: string
  rating: string
  description: string
  image: string
}

export type SortOption =
  | 'default'
  | 'name-asc'
  | 'name-desc'
  | 'price-asc'
  | 'price-desc'
  | 'rating-asc'
  | 'rating-desc'

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Rekomendasi' },
  { value: 'name-asc', label: 'Nama A–Z' },
  { value: 'name-desc', label: 'Nama Z–A' },
  { value: 'price-asc', label: 'Harga Terendah → Tertinggi' },
  { value: 'price-desc', label: 'Harga Tertinggi → Terendah' },
  { value: 'rating-asc', label: 'Rating Terendah → Tertinggi' },
  { value: 'rating-desc', label: 'Rating Tertinggi → Terendah' },
]
