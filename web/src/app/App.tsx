import { QueryProvider } from './QueryProvider'
import { AppRoutes } from './routes'

export default function App() {
  return (
    <QueryProvider>
      <AppRoutes />
    </QueryProvider>
  )
}