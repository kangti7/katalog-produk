import { createContext } from 'react'
import type { Product, ProductInput } from '../types/product'

export type Theme = 'light' | 'dark'

export interface PersistedState {
  favorites: string[]
  localItems: Product[]
  theme: Theme
}

export interface AppContextValue extends PersistedState {
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
  addLocalItem: (input: ProductInput) => Product
  removeLocalItem: (id: string) => void
  toggleTheme: () => void
}

/** Instance context dipisah dari provider agar file provider tetap hanya berisi komponen. */
export const AppContext = createContext<AppContextValue | null>(null)
