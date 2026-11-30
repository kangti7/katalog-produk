import styles from './LoadingSpinner.module.css'

interface Props {
  label?: string
}

export default function LoadingSpinner({ label = 'Memuat data produk...' }: Props) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p className="muted">{label}</p>
    </div>
  )
}
