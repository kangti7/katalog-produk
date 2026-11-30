import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import ItemCard from '../components/ItemCard'
import SkeletonGrid from '../components/SkeletonGrid'
import { useApp } from '../context/useApp'
import { useFetchData } from '../hooks/useFetchData'
import { productApi } from '../services/apiService'
import type { Product } from '../types/product'
import styles from './FavoritesPage.module.css'

export default function FavoritesPage() {
  // Global State: daftar favorit dibaca dari Context (tersimpan di localStorage).
  const { favorites, localItems } = useApp()
  const { data, isLoading, error, refetch } = useFetchData<Product[]>('products:all', (signal) =>
    productApi.getAll(signal),
  )

  const allItems = [...localItems, ...(data ?? [])]
  const favoriteItems = allItems.filter((item) => favorites.includes(String(item.id)))

  return (
    <div>
      <div className={styles.heading}>
        <div>
          <h1>Favorit Saya</h1>
          <p className="muted">
            {favorites.length} produk tersimpan. Klik ikon hati pada kartu untuk menghapus.
          </p>
        </div>
        <Link to="/katalog" className="btn btn-primary">
          Jelajahi Katalog
        </Link>
      </div>

      {isLoading && <SkeletonGrid count={4} />}
      {error && !isLoading && <ErrorState message={error} onRetry={refetch} />}

      {!isLoading && !error && favoriteItems.length === 0 && (
        <EmptyState
          title="Belum ada favorit"
          message="Simpan produk yang Anda suka dengan menekan tombol hati, lalu produk akan muncul di halaman ini."
          actionLabel="Cari Produk"
          to="/katalog"
        />
      )}

      {!isLoading && error && favoriteItems.length > 0 && (
        <p className={styles.localNotice}>
          API sedang tidak tersedia. Menampilkan favorit dari data lokal/cache pada perangkat Anda.
        </p>
      )}

      {!isLoading && favoriteItems.length > 0 && (
        <div className={styles.grid}>
          {favoriteItems.map((item) => (
            <ItemCard key={item.id} product={item} />
          ))}
        </div>
      )}
    </div>
  )
}
