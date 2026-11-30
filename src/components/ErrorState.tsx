import styles from './StateMessage.module.css'

interface Props {
  message: string
  onRetry: () => void
}

export default function ErrorState({ message, onRetry }: Props) {
  return (
    <div className={`card ${styles.wrapper}`} role="alert">
      <span className={`${styles.icon} ${styles.errorIcon}`} aria-hidden="true">
        ⚠️
      </span>
      <h3>Gagal memuat data</h3>
      <p className="muted">{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Coba Lagi
      </button>
    </div>
  )
}
