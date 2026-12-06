// Minimal until Task 12 replaces it with the real computation.
export type WeekDay = { date: string; done: boolean; isToday: boolean }
export function useStreak(_petId: string | undefined): { current: number; best: number; week: WeekDay[]; month: Set<string> } {
  return { current: 0, best: 0, week: [], month: new Set() }
}
