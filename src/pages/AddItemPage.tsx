import AddItemForm from '../components/AddItemForm'
import { useApp } from '../context/useApp'
import { useFetchData } from '../hooks/useFetchData'
import { productApi } from '../services/apiService'
import type { ProductFormValues } from '../types/product'
import { toProductInput } from '../utils/format'
import { useNavigate } from 'react-router-dom'
import styles from './AddItemPage.module.css'

export default function AddItemPage() {
  const navigate = useNavigate()
  const { addLocalItem, localItems } = useApp()
  const { data: categories } = useFetchData<string[]>('categories', (signal) =>
    productApi.getCategories(signal),
  )

  const handleSubmit = (values: ProductFormValues) => {
    const product = addLocalItem(toProductInput(values))
    navigate(`/katalog/${product.id}`)
  }

  return (
    <div>
      <div className={styles.heading}>
        <span className="chip">Form Interaktif</span>
        <h1>Tambah Produk Lokal</h1>
        <p className="muted">
          Produk yang Anda tambahkan langsung masuk ke Global State (Context API), tersimpan di
          localStorage, dan tampil bersama produk dari API.
        </p>
      </div>

      <div className={styles.layout}>
        <AddItemForm
          suggestedCategories={categories ?? []}
          onSubmit={handleSubmit}
        />

        <aside className={`card ${styles.aside}`}>
          <h2>Cara kerja</h2>
          <ol>
            <li>Isi seluruh kolom bertanda bintang.</li>
            <li>Validasi muncul di bawah input jika format belum benar.</li>
            <li>Setelah disimpan, halaman detail produk langsung terbuka.</li>
            <li>Produk tetap ada setelah browser di-refresh.</li>
          </ol>
          <div className={styles.note}>
            <strong>{localItems.length}</strong>
            <span>produk lokal tersimpan saat ini</span>
          </div>
          <p className={styles.tip}>
            Tips: gunakan URL gambar dari layanan publik seperti Unsplash atau biarkan kosong untuk
            gambar default.
          </p>
        </aside>
      </div>
    </div>
  )
}
