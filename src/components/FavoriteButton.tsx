import { useApp } from '../context/useApp'
import styles from './FavoriteButton.module.css'

interface Props {
  id: string | number
  withLabel?: boolean
}

export default function FavoriteButton({ id, withLabel = false }: Props) {
  const { isFavorite, toggleFavorite } = useApp()
  const active = isFavorite(String(id))

  return (
    <button
      type="button"
      className={`${styles.button} ${active ? styles.active : ''}`}
      aria-pressed={active}
      title={active ? 'Hapus dari favorit' : 'Tambahkan ke favorit'}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleFavorite(String(id))
      }}
    >
      <span aria-hidden="true">{active ? '♥' : '♡'}</span>
      {withLabel && <span>{active ? 'Favorit' : 'Simpan'}</span>}
    </button>
  )
}
