import { describe, expect, it } from 'vitest'
import { nextSearchParams, parseSort } from './useCatalogParams'

describe('parseSort', () => {
  it('memakai default untuk nilai sort yang tidak dikenal', () => {
    expect(parseSort(null)).toBe('default')
    expect(parseSort('tidak-ada')).toBe('default')
  })

  it('menerima opsi sort yang valid', () => {
    expect(parseSort('price-asc')).toBe('price-asc')
    expect(parseSort('name-desc')).toBe('name-desc')
  })
})

describe('nextSearchParams', () => {
  it('menyimpan page=1 di query string', () => {
    const next = nextSearchParams(new URLSearchParams(), 'page', '1')
    expect(next.get('page')).toBe('1')
    expect(next.toString()).toBe('page=1')
  })

  it('menghapus sort=default', () => {
    const next = nextSearchParams(new URLSearchParams('sort=price-asc'), 'sort', 'default')
    expect(next.has('sort')).toBe(false)
  })

  it('menghapus page saat filter selain halaman diubah', () => {
    const next = nextSearchParams(
      new URLSearchParams('search=laptop&page=3'),
      'category',
      'laptops',
    )
    expect(next.get('category')).toBe('laptops')
    expect(next.has('page')).toBe(false)
  })

  it('menjaga page saat halaman diubah', () => {
    const next = nextSearchParams(new URLSearchParams('search=laptop'), 'page', '2')
    expect(next.get('page')).toBe('2')
    expect(next.get('search')).toBe('laptop')
  })

  it('menghapus param bila nilainya kosong', () => {
    const next = nextSearchParams(new URLSearchParams('search=laptop'), 'search', '')
    expect(next.has('search')).toBe(false)
  })
})
