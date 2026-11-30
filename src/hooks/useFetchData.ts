import { useCallback, useEffect, useRef, useState } from 'react'

type Fetcher<T> = (signal: AbortSignal) => Promise<T>

interface CacheEntry {
  data: unknown
  expiresAt: number
}

interface Options {
  enabled?: boolean
}

const CACHE_TTL = 5 * 60 * 1000
const cache = new Map<string, CacheEntry>()

function readCache<T>(key: string): T | null {
  const entry = cache.get(key)
  if (!entry) return null
  if (entry.expiresAt < Date.now()) {
    cache.delete(key)
    return null
  }
  return entry.data as T
}

/**
 * Server State hook: fetching, loading, error, isEmpty, cache sederhana,
 * pembatalan request saat unmount, serta refetch(force) untuk tombol coba lagi.
 */
export function useFetchData<T>(key: string, fetcher: Fetcher<T>, options: Options = {}) {
  const enabled = options.enabled !== false
  const [data, setData] = useState<T | null>(() => (enabled ? readCache<T>(key) : null))
  const [isLoading, setIsLoading] = useState(() => enabled && readCache(key) === null)
  const [error, setError] = useState<string | null>(null)
  const [source, setSource] = useState({ key, enabled })

  // Reset data saat key/enabled berubah (disesuaikan saat render, bukan effect).
  if (source.key !== key || source.enabled !== enabled) {
    setSource({ key, enabled })
    setData(enabled ? readCache<T>(key) : null)
    setError(null)
  }

  const fetcherRef = useRef(fetcher)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  const load = useCallback(
    async (force = false) => {
      if (!enabled) return

      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller

      if (!force) {
        const cached = readCache<T>(key)
        if (cached !== null) {
          setData(cached)
          setError(null)
          setIsLoading(false)
          return
        }
      }

      setIsLoading(true)
      setError(null)

      try {
        const result = await fetcherRef.current(controller.signal)
        if (controller.signal.aborted) return
        cache.set(key, { data: result, expiresAt: Date.now() + CACHE_TTL })
        setData(result)
      } catch (caught) {
        if (controller.signal.aborted) return
        setError(caught instanceof Error ? caught.message : 'Terjadi kesalahan yang tidak diketahui.')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    },
    [enabled, key],
  )

  useEffect(() => {
    // Jalan di microtask: effect hanya menjadwalkan fetch, tidak mengubah state secara sinkron.
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void load()
    })
    return () => {
      cancelled = true
      controllerRef.current?.abort()
    }
  }, [load])

  const refetch = useCallback(() => {
    void load(true)
  }, [load])

  const isEmpty =
    !isLoading && !error && data !== null && Array.isArray(data) && data.length === 0

  return { data, isLoading, error, isEmpty, refetch }
}
