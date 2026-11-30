import { useContext } from 'react'
import { AppContext, type AppContextValue } from './contextStore'

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp harus digunakan di dalam <AppProvider>.')
  return context
}
