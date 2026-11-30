# KatalogKu — Katalog Produk Interaktif

Aplikasi web katalog produk berbasis **React + Vite + TypeScript + React Router DOM**, memakai data publik dari **[DummyJSON Products API](https://dummyjson.com/docs/products)** (tanpa API key). Fitur: pencarian, filter kategori, pengurutan, pagination, halaman detail dinamis, favorit, dan form tambah produk lokal yang tersimpan di `localStorage`.

## Menjalankan proyek

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + build produksi
npm run preview  # melihat hasil build
npm run lint     # oxlint
npm run test     # Vitest unit test
npm run test:e2e # Playwright smoke test (dev server otomatis berjalan)
npm run screenshot # menghasilkan 8 PNG di folder screenshots/
```

`playwright.config.ts` otomatis memakai **Chrome sistem** bila tersedia, sehingga `npm run test:e2e` langsung berjalan tanpa download browser. Jika ingin memakai Chromium bawaan Playwright, jalankan `npx playwright install chromium` lalu set `PW_CHANNEL=bundled`. Override manual juga bisa: `PW_CHANNEL=chrome` (atau `msedge`).

## Arsitektur Routing

`BrowserRouter` dipasang di `src/main.tsx` (client-side routing, tanpa reload halaman). `src/App.tsx` mendefinisikan **nested route**:

```
<Route element={<MainLayout />}>        // Navbar + <Outlet /> + Footer
  /                    -> HomePage
  /katalog             -> CatalogPage
  /katalog/:id         -> DetailPage (useParams)
  /favorit             -> FavoritesPage
  /tambah              -> AddItemPage
  *                    -> NotFoundPage
</Route>
```

Semua navigasi internal memakai `<Link>` / `<NavLink>`. Rute dinamis `/katalog/:id` memakai `useParams()`; jika ID berasal dari item lokal maka datanya diambil dari Context, sebaliknya di-fetch dari `/products/:id`.

Contoh URL dengan filter tersimpan di query string:

```
/katalog?search=laptop&category=laptops&sort=price-asc&page=1
```

## Implementasi 5 Jenis State

| Jenis | Lokasi | Penjelasan |
| --- | --- | --- |
| **Local State** | `Navbar.tsx` (toggle menu mobile), `ItemCard.tsx` (fallback gambar), `DetailPage.tsx` (galeri aktif), `CatalogPage.tsx` (debounce input), `AddItemForm.tsx` | `useState` untuk UI yang hanya relevan di satu komponen. |
| **Global State** | `src/context/` (`contextStore.ts`, `AppContext.tsx`, `useApp.ts`) | Context API menyimpan `favorites`, `localItems`, dan `theme`. Perubahan dipersist ke `localStorage` (`katalog-produk:v1`) dan dibaca kembali saat aplikasi dibuka. Instance context, provider, dan hook konsumen dipisah agar fast refresh tetap bekerja. |
| **Server State** | `src/hooks/useFetchData.ts` | Data API beserta `isLoading`, `error`, `isEmpty`, dan `refetch`. Cache `Map` + TTL 5 menit, request dibatalkan dengan `AbortController` saat unmount/berubah key. |
| **URL State** | `src/hooks/useCatalogParams.ts` | `useSearchParams` menyinkronkan `search`, `category`, `sort`, `page` (termasuk `page=1` ikut tercantum di URL). `page` otomatis dihapus/di-reset saat filter selain halaman berubah; hasil pencarian di-debounce 300 ms. |
| **Form State** | `src/components/AddItemForm.tsx` | Controlled components: setiap input nilaiinya berada di state `values`. `touched` + `submitted` mengontrol kapan error validasi ditampilkan. |

## Data Fetching & API Service

Seluruh pemanggilan API berada di `src/services/apiService.ts` — komponen tidak pernah memanggil `fetch` langsung:

- `productApi.getAll(signal)` → `GET /products?limit=0&select=...` (194 produk, field dipangkas agar respons ringan).
- `productApi.getById(id, signal)` → `GET /products/:id` untuk halaman detail lengkap (review, garansi, pengiriman, dll.).
- `productApi.getCategories(signal)` → `GET /products/category-list`.

Fungsi `request()` di dalam service mengecek `response.ok`, meneruskan `AbortSignal`, dan mengubah kegagalan jadi pesan error yang ramah. Komponen menampilkan:

- `SkeletonGrid` saat `isLoading` pada halaman bergrid (spinner tetap dipakai di halaman detail),
- `ErrorState` + tombol **Coba Lagi** (`refetch(true)`, mengabaikan cache) saat `error`,
- `EmptyState` + tombol **Reset Filter** / **Tambah Produk** saat `isEmpty` atau hasil filter kosong.

Filter, sorting, dan pagination dilakukan client-side agar item buatan user ikut terolah bersama data API (12 item per halaman).

## Custom Hook `useFetchData<T>`

```ts
const { data, isLoading, error, isEmpty, refetch } =
  useFetchData<Product[]>('products:all', (signal) => productApi.getAll(signal))
```

- `key` dipakai sebagai kunci cache bersama (mis. `products:all` dipakai ulang oleh Halaman Katalog, Beranda, dan Favorit sehingga tidak fetch berulang).
- `options.enabled` berguna untuk menonaktifkan fetch (mis. detail item lokal sudah tersedia di Context).
- `refetch()` memaksa request baru untuk tombol retry.
- `isEmpty` hanya bernilai `true` jika array hasil kosong dan tidak sedang loading/error.

## Validasi Form

`src/utils/validation.ts` memeriksa:

- nama produk wajib, minimal 3 karakter;
- kategori wajib;
- harga wajib angka > 0;
- rating wajib angka 0–5;
- deskripsi wajib, minimal 10 karakter;
- URL gambar opsional, harus `http://` atau `https://` jika diisi.

Error tampil di bawah tiap input (`aria-invalid`, `aria-describedby`) dan submit diblokir sampai valid. Setelah submit, `addLocalItem()` dari Context membuat produk baru, halaman detailnya langsung dibuka, dan datanya tetap ada setelah refresh.

## Smoke Test (Playwright)

`npm run test:e2e` menjalankan 8 skenario di Chromium: navigasi client-side, debounce search ke URL, filter/sort/pagination/reset, detail dinamis + back, validasi form hingga produk lokal persist di `localStorage`, toggle tema, menu hamburger mobile, serta error/retry dengan fallback produk lokal.

Seluruh request DummyJSON di-mock memakai `page.route()` di `tests/helpers/api.ts` (14 produk determinan), sehingga test tidak bergantung pada jaringan. `playwright.config.ts` otomatis menyalakan Vite di `http://127.0.0.1:5173`. Laporan HTML tersimpan di `playwright-report/` dan diabaikan oleh git.

## Unit Test (Vitest)

`npm run test` menjalankan 12 test murni (tanpa browser, tanpa jaringan) untuk:

- `src/utils/validation.test.ts` — field wajib, panjang minimum, format angka, rentang rating, dan URL gambar;
- `src/hooks/useCatalogParams.test.ts` — `parseSort` dan `nextSearchParams`, termasuk `page=1` tetap di URL serta reset `page` saat filter lain berubah.

Fungsi `parseSort` dan `nextSearchParams` sengaja diekspor dari hook agar logika URL State bisa diuji tanpa mount React. Gunakan `npm run test:watch` saat mengembangkan.

Tombol **Salin URL** di halaman Katalog menyalin query string aktif ke clipboard sehingga filter bisa dibagikan langsung.

## Screenshot

`npm run screenshot` menjalankan `tests/screenshot.spec.ts` dengan konfigurasi terpisah (`playwright.screenshot.config.ts`, Chrome sistem otomatis) dan menghasilkan 8 file `fullPage` di `screenshots/`: beranda, katalog desktop, detail, form, favorit, mode gelap, katalog mobile (390 px), dan menu mobile. Skenario ini **tidak** ikut berjalan di `npm run test:e2e` karena dikecualikan lewat `testIgnore`.

## Struktur Folder

```
playwright.config.ts         # konfigurasi Playwright + webServer Vite
playwright.screenshot.config.ts # konfigurasi khusus screenshot
vitest.config.ts             # konfigurasi Vitest (environment: node)
tests/
├── smoke.spec.ts            # 8 skenario E2E
├── screenshot.spec.ts       # 8 screenshot fullPage
└── helpers/api.ts           # mock endpoint DummyJSON + data determinan
screenshots/                 # hasil npm run screenshot
src/
├── main.tsx                 # BrowserRouter + AppProvider + CSS global
├── App.tsx                  # definisi nested routes
├── types/product.ts         # tipe Product, ProductInput, ProductFormValues, SortOption
├── styles/global.css        # CSS variables, reset, utility classes, dark mode
├── utils/
│   ├── format.ts            # format harga/rating/tanggal, placeholder image, konversi form
│   ├── validation.ts        # aturan validasi form
│   └── validation.test.ts   # 5 unit test validasi form
├── services/apiService.ts   # semua endpoint DummyJSON (fetch + error handling)
├── hooks/
│   ├── useFetchData.ts      # server state, cache, loading/error/empty, refetch
│   ├── useCatalogParams.ts  # URL state (searchParams)
│   └── useCatalogParams.test.ts # 7 unit test URL state
├── context/
│   ├── contextStore.ts      # instance Context + tipe state global
│   ├── AppContext.tsx       # provider + localStorage + tema
│   └── useApp.ts            # hook konsumen context
├── components/              # 12 reusable components (ErrorState & EmptyState berbagi StateMessage.module.css)
│   ├── Navbar, Footer, ItemCard, FavoriteButton, SearchFilterBar,
│   ├── Pagination, LoadingSpinner, SkeletonGrid, EmptyState, ErrorState,
│   ├── AddItemForm, ErrorBoundary
└── pages/                   # MainLayout (layout route) + 6 halaman
    ├── MainLayout, HomePage, CatalogPage, DetailPage,
    └── FavoritesPage, AddItemPage, NotFoundPage
```

Styling memakai **CSS Modules** per komponen halaman ditambah CSS variables global; responsif untuk mobile, tablet, dan desktop, dengan toggle tema terang/gelap di Navbar.

## Catatan

Data produk berasal dari API publik DummyJSON. Jika jaringan tidak tersedia, tiap halaman menampilkan pesan error dan tombol **Coba Lagi**, sementara produk lokal/favorit dari `localStorage` tetap ditampilkan di sampingnya. Error render tak terduga ditangkap oleh `ErrorBoundary` (`src/components/ErrorBoundary.tsx`) sehingga aplikasi tidak menjadi halaman putih. Untuk deployment statis, siapkan SPA fallback (`public/_redirects` untuk Netlify atau `vercel.json` untuk Vercel) agar refresh langsung di `/katalog/:id` tidak 404.
