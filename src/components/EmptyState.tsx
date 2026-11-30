import { Link } from 'react-router-dom'
import styles from './StateMessage.module.css'

interface Props {
  title?: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  to?: string
}

export default function EmptyState({
  title = 'Tidak ada hasil',
  message = 'Coba kata kunci lain atau ubah filter untuk menemukan produk.',
  actionLabel,
  onAction,
  to,
}: Props) {
  return (
    <div className={`card ${styles.wrapper}`}>
      <span className={styles.icon} aria-hidden="true">
        🔎
      </span>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {actionLabel &&
        (to ? (
          <Link to={to} className="btn btn-primary">
            {actionLabel}
          </Link>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        ))}
    </div>
  )
}
