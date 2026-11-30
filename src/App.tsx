import { Route, Routes } from 'react-router-dom'
import MainLayout from './pages/MainLayout'
import AddItemPage from './pages/AddItemPage'
import CatalogPage from './pages/CatalogPage'
import DetailPage from './pages/DetailPage'
import FavoritesPage from './pages/FavoritesPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

/** Nested Route: semua halaman child dirender lewat <Outlet /> di MainLayout. */
export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="katalog" element={<CatalogPage />} />
        <Route path="katalog/:id" element={<DetailPage />} />
        <Route path="favorit" element={<FavoritesPage />} />
        <Route path="tambah" element={<AddItemPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
