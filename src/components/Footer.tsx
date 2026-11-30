import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <strong>KatalogKu</strong>
          <p className="muted">
            Demo katalog produk interaktif menggunakan React, TypeScript, dan DummyJSON API.
          </p>
        </div>
        <div className={styles.links}>
          <Link to="/katalog">Jelajahi Produk</Link>
          <Link to="/favorit">Favorit Saya</Link>
          <Link to="/tambah">Tambah Item</Link>
        </div>
        <p className={styles.copy}>© {YEAR} KatalogKu. Dibuat untuk belajar.</p>
      </div>
    </footer>
  )
}
