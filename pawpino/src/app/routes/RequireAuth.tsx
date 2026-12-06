import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '@/features/auth/useSession'
import { useMaterializeDraft } from '@/features/onboarding/useMaterializeDraft'

export function RequireAuth() {
  const { session, loading } = useSession()
  const location = useLocation()
  // A pet described before sign-up becomes real on the first authenticated page, whichever it is.
  useMaterializeDraft()
  if (loading) return null
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
