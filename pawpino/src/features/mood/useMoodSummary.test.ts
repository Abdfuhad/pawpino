import { summarizeMoods } from './useMoodSummary'
import type { MoodLogRow } from '@/shared/lib/database.types'

const log = (mood: MoodLogRow['mood']): MoodLogRow => ({ id: '', pet_id: '', logged_on: '', mood, symptoms: [], duration: null, created_at: '' })

it('counts moods and labels a mostly-happy week', () => {
  const s = summarizeMoods([log('happy'), log('happy'), log('happy'), log('happy'), log('sleepy')])
  expect(s).toMatchObject({ happy: 4, sleepy: 1, itchy: 0, notGreat: 0, label: 'Mostly happy', detail: '4 happy, 1 sleepy' })
})

it('labels a mixed week and an empty one', () => {
  expect(summarizeMoods([log('happy'), log('itchy'), log('not_great')]).label).toBe('Mixed week')
  expect(summarizeMoods([])).toMatchObject({ label: 'No check-ins yet', detail: 'Tap a mood on Today' })
})
