import { Navigate, Outlet } from 'react-router'
import { useSession } from '@/features/auth/useSession'

/** Welcome / login / signup: a returning user with a stored session skips straight to Today. */
export function RedirectIfAuthed() {
  const { session, loading } = useSession()
  if (loading) return null
  if (session) return <Navigate to="/today" replace />
  return <Outlet />
}
