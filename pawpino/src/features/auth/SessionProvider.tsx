import type { Session } from '@supabase/supabase-js'
import { createContext, useEffect, useState, type PropsWithChildren } from 'react'
import { supabase } from '@/shared/lib/supabase'

export type SessionState = { session: Session | null; loading: boolean }
export const SessionContext = createContext<SessionState>({ session: null, loading: true })

export function SessionProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SessionState>({ session: null, loading: true })

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setState({ session: data.session, loading: false }))
      .catch(() => setState({ session: null, loading: false }))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setState({ session, loading: false }))
    return () => sub.subscription.unsubscribe()
  }, [])

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>
}
