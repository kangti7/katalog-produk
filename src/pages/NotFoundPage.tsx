import EmptyState from '../components/EmptyState'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  return (
    <div className={styles.wrapper}>
      <EmptyState
        title="404 — Halaman tidak ditemukan"
        message="Alamat yang Anda buka tidak tersedia. Kembali ke beranda untuk memulai lagi."
        actionLabel="Ke Beranda"
        to="/"
      />
    </div>
  )
}
