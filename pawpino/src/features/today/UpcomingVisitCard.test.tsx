import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/test/render'
import type { VetVisitRow } from '@/shared/lib/database.types'
import { nextVisit, UpcomingVisitCard } from './UpcomingVisitCard'

const visit = (id: string, at: string) => ({ id, at, title: id, vet_name: null, clinic: 'Happy Paws' }) as VetVisitRow

describe('nextVisit', () => {
  it('returns the soonest future visit and ignores past ones', () => {
    const v = [visit('past', '2020-01-01T10:00:00Z'), visit('later', '2031-01-01T10:00:00Z'), visit('soon', '2030-01-01T10:00:00Z')]
    expect(nextVisit(v, '2026-12-14T00:00:00Z')?.id).toBe('soon')
  })
  it('returns undefined when nothing is upcoming', () => {
    expect(nextVisit([visit('past', '2020-01-01T10:00:00Z')], '2026-12-14T00:00:00Z')).toBeUndefined()
  })
})

describe('UpcomingVisitCard', () => {
  it('shows title and clinic', () => {
    renderWithRouter(<UpcomingVisitCard visit={visit('Rabies shot', '2030-01-01T10:00:00Z')} />)
    expect(screen.getByText('Vet visit: Rabies shot')).toBeTruthy()
    expect(screen.getByText(/Happy Paws/)).toBeTruthy()
  })
})
