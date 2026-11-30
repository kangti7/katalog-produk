import styles from './Pagination.module.css'

interface Props {
  currentPage: number
  totalPages: number
  onChange: (page: number) => void
}

function pageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages: (number | '…')[] = [1]
  if (current > 3) pages.push('…')
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page++) {
    pages.push(page)
  }
  if (current < total - 2) pages.push('…')
  pages.push(total)
  return pages
}

export default function Pagination({ currentPage, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Navigasi halaman">
      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        ← Sebelumnya
      </button>

      <div className={styles.pages}>
        {pageNumbers(currentPage, totalPages).map((page, index) =>
          page === '…' ? (
            <span key={`dots-${index}`} className={styles.dots}>
              …
            </span>
          ) : (
            <button
              type="button"
              key={page}
              className={`${styles.page} ${page === currentPage ? styles.current : ''}`}
              aria-current={page === currentPage ? 'page' : undefined}
              onClick={() => onChange(page)}
            >
              {page}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        className={styles.step}
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Berikutnya →
      </button>
    </nav>
  )
}
