import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { ProductFormValues } from '../types/product'
import { EMPTY_FORM, validateProductForm, type FormErrors } from '../utils/validation'
import styles from './AddItemForm.module.css'

interface Props {
  suggestedCategories: string[]
  onSubmit: (values: ProductFormValues) => void
}

type Field = keyof ProductFormValues

const fields: { name: Field; label: string; placeholder: string; hint?: string }[] = [
  { name: 'title', label: 'Nama Produk *', placeholder: 'Contoh: Kopi Susu Gula Aren' },
  { name: 'category', label: 'Kategori *', placeholder: 'Contoh: minuman' },
  { name: 'price', label: 'Harga (USD) *', placeholder: 'Contoh: 12.99', hint: 'Angka lebih dari 0' },
  { name: 'rating', label: 'Rating *', placeholder: 'Contoh: 4.5', hint: 'Angka antara 0 dan 5' },
  {
    name: 'description',
    label: 'Deskripsi *',
    placeholder: 'Ceritakan produk secara singkat (minimal 10 karakter)',
  },
  {
    name: 'image',
    label: 'URL Gambar',
    placeholder: 'https://contoh.com/gambar.jpg',
    hint: 'Opsional — kosongkan untuk gambar default',
  },
]

export default function AddItemForm({ suggestedCategories, onSubmit }: Props) {
  // Form State: nilai input terkontrol + field yang sudah disentuh + status submit.
  const [values, setValues] = useState<ProductFormValues>(EMPTY_FORM)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const errors: FormErrors = validateProductForm(values)
  const errorFor = (field: Field) => ((touched[field] || submitted) ? errors[field] : undefined)

  const setField = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) return
    onSubmit(values)
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <datalist id="category-suggestions">
        {suggestedCategories.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>

      {fields.map((field) => {
        const error = errorFor(field.name)
        const inputProps = {
          id: field.name,
          name: field.name,
          value: values[field.name],
          placeholder: field.placeholder,
          'aria-invalid': Boolean(error),
          'aria-describedby': error ? `${field.name}-error` : undefined,
          onBlur: () => setTouched((current) => ({ ...current, [field.name]: true })),
          onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setField(field.name, event.target.value),
          className: `${styles.input} ${error ? styles.invalid : ''}`,
        }

        return (
          <div
            className={`${styles.field} ${field.name === 'description' ? styles.wide : ''}`}
            key={field.name}
          >
            <label htmlFor={field.name}>{field.label}</label>
            {field.name === 'description' ? (
              <textarea {...inputProps} rows={4} />
            ) : (
              <input
                {...inputProps}
                type="text"
                list={field.name === 'category' ? 'category-suggestions' : undefined}
                inputMode={field.name === 'price' || field.name === 'rating' ? 'decimal' : undefined}
              />
            )}
            {error ? (
              <p className={styles.error} id={`${field.name}-error`}>
                {error}
              </p>
            ) : (
              field.hint && <p className={styles.hint}>{field.hint}</p>
            )}
          </div>
        )
      })}

      <div className={styles.actions}>
        <button type="reset" className="btn btn-ghost" onClick={() => { setValues(EMPTY_FORM); setTouched({}); setSubmitted(false) }}>
          Kosongkan
        </button>
        <button type="submit" className="btn btn-primary">
          Simpan ke Katalog
        </button>
      </div>
    </form>
  )
}
