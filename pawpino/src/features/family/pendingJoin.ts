const KEY = 'pawpino.pendingJoin'

/** An invite opened while logged out: remembered through log in or sign up, cleared on sign-out with the rest of pawpino.*. */
export const setPendingJoin = (token: string) => localStorage.setItem(KEY, token)

/** Where to go after signing in: back to the invite if there was one, else `fallback`. */
export function afterAuthPath(fallback: string): string {
  const token = localStorage.getItem(KEY)
  localStorage.removeItem(KEY)
  return token ? `/join/${token}` : fallback
}
