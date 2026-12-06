import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import type { PropsWithChildren } from 'react'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { Toaster } from '@/shared/ui/sonner'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

export function Providers({ children }: PropsWithChildren) {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <SessionProvider>
          {children}
          <Toaster />
        </SessionProvider>
      </MotionConfig>
    </QueryClientProvider>
  )
}
