import { addMonths, daysBetween, formatTime, toLocalDate } from './dates'

it('formats the local date, not UTC', () => {
  const d = new Date(2026, 11, 6, 23, 50) // 23:50 local on 6 Dec
  expect(toLocalDate(d)).toBe('2026-12-06')
})

it('zero-pads month and day', () => {
  expect(toLocalDate(new Date(2026, 0, 5))).toBe('2026-01-05')
})

it('formats a postgres time as 12-hour', () => {
  expect(formatTime('18:30:00')).toBe('6:30 pm')
  expect(formatTime('08:00:00')).toBe('8:00 am')
  expect(formatTime('08:00')).toBe('8:00 am')
  expect(formatTime('00:15:00')).toBe('12:15 am')
  expect(formatTime('12:05:00')).toBe('12:05 pm')
})

it('adds months to an ISO date', () => {
  expect(addMonths('2025-12-02', 12)).toBe('2026-12-02')
  expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
})

it('counts days between', () => {
  expect(daysBetween('2026-12-06', '2026-12-10')).toBe(4)
  expect(daysBetween('2026-12-10', '2026-12-06')).toBe(-4)
})
