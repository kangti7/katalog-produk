import { useEffect, useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import ItemCard from '../components/ItemCard'
import SkeletonGrid from '../components/SkeletonGrid'
import Pagination from '../components/Pagination'
import SearchFilterBar from '../components/SearchFilterBar'
import { useApp } from '../context/useApp'
import { useCatalogParams } from '../hooks/useCatalogParams'
import { useFetchData } from '../hooks/useFetchData'
import { productApi } from '../services/apiService'
import type { Product } from '../types/product'
import styles from './CatalogPage.module.css'

const PAGE_SIZE = 12

export default function CatalogPage() {
  // URL State: search/category/sort/page tersinkron dengan query parameter.
  const { params, setParam, reset } = useCatalogParams()
  const { localItems } = useApp()

  // Server State via custom hook + API service.
  const productsState = useFetchData<Product[]>('products:all', (signal) => productApi.getAll(signal))
  const categoriesState = useFetchData<string[]>('categories', (signal) => productApi.getCategories(signal))

  // Local State: nilai input search di-debounce sebelum ditulis ke URL.
  const [searchInput, setSearchInput] = useState(params.search)
  const [syncedSearch, setSyncedSearch] = useState(params.search)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])
  if (syncedSearch !== params.search) {
    setSyncedSearch(params.search)
    setSearchInput(params.search)
  }
  useEffect(() => {
    if (searchInput === params.search) return
    const timer = window.setTimeout(() => setParam('search', searchInput), 300)
    return () => window.clearTimeout(timer)
  }, [searchInput, params.search, setParam])

  const allItems = useMemo(
    () => [...localItems, ...(productsState.data ?? [])],
    [localItems, productsState.data],
  )

  const categories = useMemo(
    () =>
      Array.from(
        new Set([...(categoriesState.data ?? []), ...localItems.map((item) => item.category)]),
      ).sort((a, b) => a.localeCompare(b)),
    [categoriesState.data, localItems],
  )

  const filtered = useMemo(() => {
    const term = params.search.trim().toLowerCase()
    const result = allItems.filter((item) => {
      const matchesSearch =
        !term ||
        item.title.toLowerCase().includes(term) ||
        (item.brand ?? '').toLowerCase().includes(term)
      const matchesCategory = !params.category || item.category === params.category
      return matchesSearch && matchesCategory
    })

    switch (params.sort) {
      case 'name-asc':
        return result.sort((a, b) => a.title.localeCompare(b.title))
      case 'name-desc':
        return result.sort((a, b) => b.title.localeCompare(a.title))
      case 'price-asc':
        return result.sort((a, b) => a.price - b.price)
      case 'price-desc':
        return result.sort((a, b) => b.price - a.price)
      case 'rating-asc':
        return result.sort((a, b) => a.rating - b.rating)
      case 'rating-desc':
        return result.sort((a, b) => b.rating - a.rating)
      default:
        return result
    }
  }, [allItems, params.category, params.search, params.sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  useEffect(() => {
    if (params.page > totalPages) setParam('page', String(totalPages))
  }, [params.page, totalPages, setParam])

  const safePage = Math.min(params.page, totalPages)
  const visibleItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const hasError = Boolean(productsState.error) && !productsState.isLoading
  const showLocalNotice = hasError && localItems.length > 0

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
    } catch {
      // Clipboard bisa diblokir browser; URL tetap terlihat di address bar.
    }
  }

  return (
    <div>
      <div className={styles.heading}>
        <div>
          <h1>Katalog Produk</h1>
          <p className="muted">
            Cari, filter, dan urutkan produk. Semua pilihan Anda tersimpan di URL.
          </p>
        </div>
        <div className={styles.headingActions}>
          <span className={styles.count}>{filtered.length} produk ditemukan</span>
          <button type="button" className="btn btn-ghost" onClick={handleCopyUrl}>
            {copied ? '✓ Tersalin' : '🔗 Salin URL'}
          </button>
        </div>
      </div>

      <SearchFilterBar
        categories={categories}
        search={searchInput}
        category={params.category}
        sort={params.sort}
        onSearchChange={setSearchInput}
        onCategoryChange={(value) => setParam('category', value)}
        onSortChange={(value) => setParam('sort', value)}
        onReset={() => { reset(); setSearchInput('') }}
      />

      {productsState.isLoading && <SkeletonGrid count={12} />}

      {hasError && productsState.error && (
        <ErrorState message={productsState.error} onRetry={productsState.refetch} />
      )}

      {!productsState.isLoading && !hasError && productsState.isEmpty && filtered.length === 0 && (
        <EmptyState
          title="Belum ada produk"
          message="Data dari API kosong. Tambahkan produk pertama Anda agar muncul di katalog."
          actionLabel="Tambah Produk"
          to="/tambah"
        />
      )}

      {!productsState.isLoading && !hasError && !productsState.isEmpty && filtered.length === 0 && (
        <EmptyState
          title="Produk tidak ditemukan"
          message={`Tidak ada hasil untuk "${params.search || params.category}". Coba kata kunci atau kategori lain.`}
          actionLabel="Reset Filter"
          onAction={() => { reset(); setSearchInput('') }}
        />
      )}

      {!productsState.isLoading && filtered.length > 0 && (
        <>
          {showLocalNotice && (
            <p className={styles.localNotice}>
              API sedang tidak tersedia. Menampilkan {localItems.length} produk lokal dari perangkat
              Anda.
            </p>
          )}
          <p className={`muted ${styles.pageInfo}`}>
            Menampilkan {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)}{' '}
            dari {filtered.length} produk
          </p>
          <div className={styles.grid}>
            {visibleItems.map((product) => (
              <ItemCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onChange={(page) => setParam('page', String(page))}
          />
        </>
      )}
    </div>
  )
}
