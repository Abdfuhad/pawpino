/** Forget everything Pawpino keeps in the browser: run on sign-out so the next user starts clean. */
export function clearLocalState() {
  for (const store of [localStorage, sessionStorage]) {
    Object.keys(store).filter((k) => k.startsWith('pawpino.')).forEach((k) => store.removeItem(k))
  }
}
