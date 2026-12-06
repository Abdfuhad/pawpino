import { PageHeader } from '@/shared/layout/PageHeader'
import { Pip } from '@/shared/pip/Pip'

/** Temporary page body for routes a later task fills in. */
export function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title={title} back />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-brown">
        <Pip pose="resting" size={120} />
        <p className="text-sm">Coming together soon.</p>
      </div>
    </div>
  )
}
