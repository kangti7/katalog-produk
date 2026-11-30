import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SORT_OPTIONS, type SortOption } from '../types/product'

export interface CatalogParams {
  search: string
  category: string
  sort: SortOption
  page: number
}

export type CatalogParamKey = 'search' | 'category' | 'sort' | 'page'

export function parseSort(value: string | null): SortOption {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as SortOption)
    : 'default'
}

/** Update satu query param; filter selain halaman otomatis menghapus `page`. */
export function nextSearchParams(
  current: URLSearchParams,
  key: CatalogParamKey,
  value: string,
): URLSearchParams {
  const next = new URLSearchParams(current)
  if (!value || (key === 'sort' && value === 'default')) {
    next.delete(key)
  } else {
    next.set(key, value)
  }
  if (key !== 'page') next.delete('page')
  return next
}

/**
 * URL State: seluruh filter katalog tercermin di query string dan bisa dibagikan.
 */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const params = useMemo<CatalogParams>(
    () => ({
      search: searchParams.get('search') ?? '',
      category: searchParams.get('category') ?? '',
      sort: parseSort(searchParams.get('sort')),
      page: Math.max(1, Number(searchParams.get('page')) || 1),
    }),
    [searchParams],
  )

  const setParam = useCallback(
    (key: CatalogParamKey, value: string) => {
      setSearchParams((current) => nextSearchParams(current, key, value), {
        replace: key === 'search',
      })
    },
    [setSearchParams],
  )

  const reset = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }, [setSearchParams])

  return { params, setParam, reset }
}
