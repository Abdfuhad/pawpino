import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '@/features/auth/useSession'

export function RequireAuth() {
  const { session, loading } = useSession()
  const location = useLocation()
  if (loading) return null
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
