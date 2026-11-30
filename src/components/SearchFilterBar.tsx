import { SORT_OPTIONS, type SortOption } from '../types/product'
import styles from './SearchFilterBar.module.css'

interface Props {
  categories: string[]
  search: string
  category: string
  sort: SortOption
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onSortChange: (value: SortOption) => void
  onReset: () => void
}

export default function SearchFilterBar({
  categories,
  search,
  category,
  sort,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onReset,
}: Props) {
  const hasFilter = Boolean(search || category || sort !== 'default')

  return (
    <section className={`card ${styles.bar}`} aria-label="Pencarian dan filter katalog">
      <label className={styles.search}>
        <span className={styles.label}>Cari produk</span>
        <span className={styles.inputWrap}>
          <span aria-hidden="true">🔍</span>
          <input
            type="search"
            value={search}
            placeholder="Cari nama produk atau brand..."
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </span>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Kategori</span>
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
          <option value="">Semua kategori</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Urutkan</span>
        <select value={sort} onChange={(event) => onSortChange(event.target.value as SortOption)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className={`btn btn-ghost ${styles.reset}`}
        onClick={onReset}
        disabled={!hasFilter}
      >
        Reset
      </button>
    </section>
  )
}
