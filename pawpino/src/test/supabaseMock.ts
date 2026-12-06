/* Chainable, thenable stand-in for supabase.from(). Each table resolves to the result you give it. */
type Result = { data: unknown; error: { message: string } | null }
type Call = [method: string, ...args: unknown[]]

const METHODS = ['insert', 'upsert', 'update', 'delete', 'select', 'single', 'maybeSingle', 'eq', 'neq', 'in', 'gte', 'lte', 'gt', 'lt', 'order', 'limit', 'is', 'not'] as const

export function mockSupabase(results: Record<string, Result | Result[]> = {}) {
  const calls: Record<string, Call[]> = {}
  const hits: Record<string, number> = {}
  const from = vi.fn((table: string) => {
    const builder: Record<string, unknown> = {}
    for (const m of METHODS) {
      builder[m] = vi.fn((...args: unknown[]) => {
        ;(calls[table] ??= []).push([m, ...args])
        return builder
      })
    }
    builder.then = (res: (v: Result) => unknown, rej?: (e: unknown) => unknown) => {
      const r = results[table]
      const value = Array.isArray(r) ? r[Math.min(hits[table] ?? 0, r.length - 1)] : r
      hits[table] = (hits[table] ?? 0) + 1
      return Promise.resolve(value ?? { data: null, error: null }).then(res, rej)
    }
    return builder
  })
  /** Arguments of the first call to `method` on `table`. */
  const argsOf = (table: string, method: string) => calls[table]?.find((c) => c[0] === method)?.slice(1)
  const allArgsOf = (table: string, method: string) => (calls[table] ?? []).filter((c) => c[0] === method).map((c) => c.slice(1))
  return { from, calls, argsOf, allArgsOf }
}
