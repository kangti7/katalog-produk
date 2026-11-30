import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product, ProductInput } from '../types/product'
import { PLACEHOLDER_IMAGE } from '../utils/format'
import { AppContext, type AppContextValue, type PersistedState } from './contextStore'

const STORAGE_KEY = 'katalog-produk:v1'

function readStoredState(): PersistedState {
  const fallback: PersistedState = { favorites: [], localItems: [], theme: 'light' }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((id) => typeof id === 'string') : [],
      localItems: Array.isArray(parsed.localItems) ? (parsed.localItems as Product[]) : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return fallback
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(readStoredState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // localStorage bisa penuh atau diblokir; aplikasi tetap berfungsi di memori.
    }
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
  }, [state.theme])

  const toggleFavorite = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter((favorite) => favorite !== id)
        : [...current.favorites, id],
    }))
  }, [])

  const isFavorite = useCallback(
    (id: string) => state.favorites.includes(id),
    [state.favorites],
  )

  const addLocalItem = useCallback((input: ProductInput): Product => {
    const item: Product = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: input.title,
      description: input.description,
      category: input.category,
      price: input.price,
      rating: input.rating,
      thumbnail: input.image || PLACEHOLDER_IMAGE,
      images: [input.image || PLACEHOLDER_IMAGE],
      brand: 'Buatan Anda',
      stock: 1,
      tags: ['lokal'],
      isLocal: true,
    }

    setState((current) => ({ ...current, localItems: [item, ...current.localItems] }))
    return item
  }, [])

  const removeLocalItem = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      localItems: current.localItems.filter((item) => String(item.id) !== id),
      favorites: current.favorites.filter((favorite) => favorite !== id),
    }))
  }, [])

  const toggleTheme = useCallback(() => {
    setState((current) => ({ ...current, theme: current.theme === 'light' ? 'dark' : 'light' }))
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      toggleFavorite,
      isFavorite,
      addLocalItem,
      removeLocalItem,
      toggleTheme,
    }),
    [state, toggleFavorite, isFavorite, addLocalItem, removeLocalItem, toggleTheme],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
