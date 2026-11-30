import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './StateMessage.module.css'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/** Menangkap error render tak terduga agar aplikasi tidak menjadi halaman putih. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary menangkap error:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className={`card ${styles.wrapper}`} role="alert">
        <span className={`${styles.icon} ${styles.errorIcon}`} aria-hidden="true">
          ⚠️
        </span>
        <h3>Aplikasi mengalami masalah</h3>
        <p className="muted">
          Terjadi error saat merender halaman. Coba muat ulang, atau kembali ke beranda untuk
          memulai lagi.
        </p>
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Muat ulang halaman
          </button>
          <Link
            to="/"
            className="btn btn-ghost"
            onClick={() => this.setState({ hasError: false })}
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    )
  }
}
