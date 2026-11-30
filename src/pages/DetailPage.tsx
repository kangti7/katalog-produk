import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import FavoriteButton from '../components/FavoriteButton'
import LoadingSpinner from '../components/LoadingSpinner'
import { useApp } from '../context/useApp'
import { useFetchData } from '../hooks/useFetchData'
import { productApi } from '../services/apiService'
import type { Product } from '../types/product'
import { formatDate, formatPrice, formatRating, PLACEHOLDER_IMAGE } from '../utils/format'
import styles from './DetailPage.module.css'

export default function DetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { localItems, removeLocalItem } = useApp()

  // Item buatan user lebih diutamakan; item API diambil lewat Dynamic Route /katalog/:id.
  const localProduct = localItems.find((item) => String(item.id) === id)
  const remoteState = useFetchData<Product>(
    `product:${id ?? 'none'}`,
    (signal) => productApi.getById(id ?? '', signal),
    { enabled: !localProduct && Boolean(id) },
  )

  const product = localProduct ?? remoteState.data
  const [selectedImage, setSelectedImage] = useState('')

  if (!localProduct && remoteState.isLoading) return <LoadingSpinner label="Memuat detail produk..." />

  if (!localProduct && remoteState.error) {
    return <ErrorState message={remoteState.error} onRetry={remoteState.refetch} />
  }

  if (!product) {
    return (
      <EmptyState
        title="Produk tidak ditemukan"
        message={`Tidak ada produk dengan ID "${id}".`}
        actionLabel="Kembali ke Katalog"
        to="/katalog"
      />
    )
  }

  const gallery = product.images?.length ? product.images : [product.thumbnail]
  const activeImage =
    selectedImage === PLACEHOLDER_IMAGE || gallery.includes(selectedImage)
      ? selectedImage
      : (product.thumbnail ?? '')

  return (
    <div>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/katalog">Katalog</Link>
        <span>/</span>
        <span>{product.category}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            <img
              src={activeImage || PLACEHOLDER_IMAGE}
              alt={product.title}
              onError={() => setSelectedImage(PLACEHOLDER_IMAGE)}
            />
          </div>
          {gallery.length > 1 && (
            <div className={styles.thumbs}>
              {gallery.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`${styles.thumb} ${activeImage === image ? styles.thumbActive : ''}`}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`Lihat gambar ${index + 1}`}
                >
                  <img src={image} alt="" onError={() => setSelectedImage(PLACEHOLDER_IMAGE)} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          <div className={styles.tags}>
            <span className="chip">{product.category}</span>
            {product.isLocal && <span className={styles.localBadge}>Produk Lokal</span>}
          </div>
          <h1>{product.title}</h1>
          {product.brand && <p className={`muted ${styles.brand}`}>Brand: {product.brand}</p>}

          <div className={styles.ratingRow}>
            <span className={styles.stars}>★★★★★</span>
            <strong>{formatRating(product.rating)}</strong>
            <span className="muted">/ 5.0</span>
          </div>

          <div className={styles.priceRow}>
            <strong className={styles.price}>{formatPrice(product.price)}</strong>
            <FavoriteButton id={product.id} withLabel />
          </div>

          <p className={styles.description}>{product.description}</p>

          <div className={styles.facts}>
            <div>
              <span className="muted">Stok</span>
              <strong>{product.stock ?? '—'}</strong>
            </div>
            <div>
              <span className="muted">SKU</span>
              <strong>{product.sku ?? 'Lokal'}</strong>
            </div>
            <div>
              <span className="muted">Min. Pesan</span>
              <strong>{product.minimumOrderQuantity ?? 1}</strong>
            </div>
          </div>

          {product.tags && product.tags.length > 0 && (
            <div className={styles.tagList}>
              {product.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>
          )}

          <div className={styles.actions}>
            <Link to="/katalog" className="btn btn-ghost">
              ← Kembali ke Katalog
            </Link>
            {product.isLocal && (
              <button
                type="button"
                className={`btn ${styles.deleteButton}`}
                onClick={() => {
                  removeLocalItem(String(product.id))
                  navigate('/katalog')
                }}
              >
                Hapus Produk
              </button>
            )}
          </div>
        </div>
      </div>

      {(product.shippingInformation ||
        product.warrantyInformation ||
        product.returnPolicy ||
        product.availabilityStatus) && (
        <section className={styles.extra}>
          <h2>Informasi Tambahan</h2>
          <div className={styles.extraGrid}>
            {product.availabilityStatus && (
              <div className="card">
                <span>Availability</span>
                <strong>{product.availabilityStatus}</strong>
              </div>
            )}
            {product.shippingInformation && (
              <div className="card">
                <span>Pengiriman</span>
                <strong>{product.shippingInformation}</strong>
              </div>
            )}
            {product.warrantyInformation && (
              <div className="card">
                <span>Garansi</span>
                <strong>{product.warrantyInformation}</strong>
              </div>
            )}
            {product.returnPolicy && (
              <div className="card">
                <span>Kebijakan Return</span>
                <strong>{product.returnPolicy}</strong>
              </div>
            )}
          </div>
        </section>
      )}

      {product.reviews && product.reviews.length > 0 && (
        <section className={styles.extra}>
          <h2>Ulasan Pembeli ({product.reviews.length})</h2>
          <div className={styles.reviews}>
            {product.reviews.map((review, index) => (
              <article className="card" key={`${review.reviewerEmail}-${index}`}>
                <div className={styles.reviewHead}>
                  <strong>{review.reviewerName}</strong>
                  <span className={styles.stars}>{'★'.repeat(review.rating)}</span>
                </div>
                <p>{review.comment}</p>
                <small className="muted">{formatDate(review.date)}</small>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
