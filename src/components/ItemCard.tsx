import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types/product'
import { formatPrice, formatRating, PLACEHOLDER_IMAGE } from '../utils/format'
import FavoriteButton from './FavoriteButton'
import styles from './ItemCard.module.css'

interface Props {
  product: Product
}

export default function ItemCard({ product }: Props) {
  // Local State: fallback gambar saat URL gambar API gagal dimuat.
  const [imageSrc, setImageSrc] = useState(product.thumbnail || PLACEHOLDER_IMAGE)

  return (
    <article className={`card ${styles.card}`}>
      <div className={styles.imageWrap}>
        <Link to={`/katalog/${product.id}`} aria-label={`Lihat detail ${product.title}`}>
          <img
            src={imageSrc}
            alt={product.title}
            loading="lazy"
            onError={() => setImageSrc(PLACEHOLDER_IMAGE)}
          />
        </Link>
        <div className={styles.favorite}>
          <FavoriteButton id={product.id} />
        </div>
        {product.isLocal && <span className={styles.localBadge}>Lokal</span>}
      </div>

      <div className={styles.body}>
        <span className="chip">{product.category}</span>
        <h3 className={styles.title}>
          <Link to={`/katalog/${product.id}`}>{product.title}</Link>
        </h3>
        {product.brand && <p className={`muted ${styles.brand}`}>{product.brand}</p>}

        <div className={styles.meta}>
          <strong className={styles.price}>{formatPrice(product.price)}</strong>
          <span className={styles.rating} aria-label={`Rating ${product.rating}`}>
            ★ {formatRating(product.rating)}
          </span>
        </div>

        <Link to={`/katalog/${product.id}`} className={styles.detailLink}>
          Lihat detail →
        </Link>
      </div>
    </article>
  )
}
