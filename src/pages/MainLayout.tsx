import { Outlet } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import styles from './MainLayout.module.css'

/** Layout route: Navbar + <Outlet /> + Footer untuk semua halaman. */
export default function MainLayout() {
  return (
    <div className={styles.shell}>
      <Navbar />
      <main className={`container ${styles.main}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
