import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../context/useApp'
import styles from './Navbar.module.css'

const links = [
  { to: '/', label: 'Beranda' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/favorit', label: 'Favorit' },
  { to: '/tambah', label: 'Tambah Item' },
]

export default function Navbar() {
  // Local State: toggle menu mobile di komponen Navbar.
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { favorites, theme, toggleTheme } = useApp()

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <NavLink to="/" className={styles.brand} onClick={() => setIsMenuOpen(false)}>
          <span className={styles.logo}>K</span>
          <span>
            Katalog<span className={styles.brandAccent}>Ku</span>
          </span>
        </NavLink>

        <button
          type="button"
          className={styles.menuButton}
          aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ''}`} aria-label="Navigasi utama">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
              {link.to === '/favorit' && favorites.length > 0 && (
                <span className={styles.badge}>{favorites.length}</span>
              )}
            </NavLink>
          ))}
          <button type="button" className={styles.themeButton} onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Mode gelap' : 'Mode terang'}
          </button>
        </nav>
      </div>
    </header>
  )
}
