import { useContext } from 'react'
import { SessionContext, type SessionState } from './SessionProvider'

export function useSession(): SessionState {
  return useContext(SessionContext)
}
