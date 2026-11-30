import { Link } from 'react-router-dom'
import ErrorState from '../components/ErrorState'
import ItemCard from '../components/ItemCard'
import SkeletonGrid from '../components/SkeletonGrid'
import { useApp } from '../context/useApp'
import { useFetchData } from '../hooks/useFetchData'
import { productApi } from '../services/apiService'
import type { Product } from '../types/product'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { localItems, favorites } = useApp()
  const productsState = useFetchData<Product[]>('products:all', (signal) => productApi.getAll(signal))
  const categoriesState = useFetchData<string[]>('categories', (signal) => productApi.getCategories(signal))

  const products = productsState.data ?? []
  const featured = [...localItems, ...products].slice(0, 4)
  const categories = categoriesState.data ?? []
  const hasError = Boolean(productsState.error) && !productsState.isLoading

  return (
    <div>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className="chip">Katalog Produk Interaktif</span>
          <h1>
            Temukan produk favoritmu, <span>jelajahi dengan mudah.</span>
          </h1>
          <p>
            Ratusan produk dari DummyJSON API dengan pencarian, filter kategori, pengurutan,
            pagination, halaman detail, dan daftar favorit — semuanya tersimpan di browser Anda.
          </p>
          <div className={styles.heroActions}>
            <Link to="/katalog" className="btn btn-primary">
              Jelajahi Katalog →
            </Link>
            <Link to="/tambah" className="btn btn-ghost">
              + Tambah Produk
            </Link>
          </div>
          <div className={styles.stats}>
            <div>
              <strong>{products.length || '194'}</strong>
              <span>Produk API</span>
            </div>
            <div>
              <strong>{categories.length || '20'}</strong>
              <span>Kategori</span>
            </div>
            <div>
              <strong>{favorites.length}</strong>
              <span>Favorit Anda</span>
            </div>
          </div>
        </div>
        <div className={styles.heroArt} aria-hidden="true">
          <div className={styles.orb} />
          <span className={styles.artCard}>🛍️</span>
          <span className={styles.artCardSmall}>⭐</span>
        </div>
      </section>

      <section className={styles.section}>
        <div className="section-heading">
          <div>
            <h2>Pilihan untuk Anda</h2>
            <p className="muted">Beberapa produk unggulan dari katalog.</p>
          </div>
          <Link to="/katalog" className={styles.seeAll}>
            Lihat semua →
          </Link>
        </div>

        {productsState.isLoading && <SkeletonGrid count={4} />}
        {hasError && productsState.error && (
          <ErrorState message={productsState.error} onRetry={productsState.refetch} />
        )}
        {!productsState.isLoading && featured.length > 0 && (
          <div className={styles.grid}>
            {featured.map((product) => (
              <ItemCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {!productsState.isLoading && categories.length > 0 && (
        <section className={styles.section}>
          <div className="section-heading">
            <div>
              <h2>Jelajahi kategori</h2>
              <p className="muted">Klik kategori untuk langsung memfilter katalog.</p>
            </div>
          </div>
          <div className={styles.categories}>
            {categories.slice(0, 12).map((category) => (
              <Link
                key={category}
                to={`/katalog?category=${encodeURIComponent(category)}`}
                className={styles.category}
              >
                <span aria-hidden="true">🧺</span>
                <span>{category}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
