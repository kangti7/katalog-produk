import styles from './SkeletonGrid.module.css'

interface Props {
  count?: number
  label?: string
}

/** Placeholder grid saat data API masih dimuat. Bukan <article>, jadi tidak mengganggu hasil test. */
export default function SkeletonGrid({ count = 8, label = 'Memuat data produk...' }: Props) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <p className={`muted ${styles.label}`}>{label}</p>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div className={`card ${styles.card}`} key={index}>
            <div className={styles.image} />
            <div className={styles.body}>
              <div className={`${styles.line} ${styles.short}`} />
              <div className={styles.line} />
              <div className={`${styles.line} ${styles.medium}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
