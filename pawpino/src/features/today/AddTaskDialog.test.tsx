import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddTaskDialog } from './AddTaskDialog'

function setup() {
  const onSave = vi.fn()
  render(<AddTaskDialog open onOpenChange={vi.fn()} onSave={onSave} />)
  return onSave
}
const pick = async (name: string) => { await userEvent.click(screen.getByLabelText('What?')); await userEvent.click(screen.getByRole('option', { name: new RegExp(name) })) }
const save = () => userEvent.click(screen.getByRole('button', { name: 'Add task' }))

it('walk keywords fill the name and a usual time, and the time can be changed', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByRole('radio', { name: 'Walk' }))
  expect(screen.queryByRole('listbox')).toBeNull()
  await userEvent.click(screen.getByLabelText('What?'))
  expect(screen.getAllByRole('option')).toHaveLength(2)
  await userEvent.click(screen.getByRole('option', { name: /Evening walk/ }))
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(screen.getByLabelText('When')).toHaveValue('18:00')
  await userEvent.clear(screen.getByLabelText('When'))
  await userEvent.type(screen.getByLabelText('When'), '17:30')
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Evening walk', kind: 'walk', time: '17:30' })
})

it('meals show the keyword list and every repeat option, defaulting to daily', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByLabelText('What?'))
  expect(screen.getAllByRole('option')).toHaveLength(3)
  await userEvent.type(screen.getByLabelText('What?'), 'lu')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  expect(screen.getByRole('option', { name: /Lunch/ })).toBeInTheDocument()
  expect(screen.getAllByRole('radio', { name: /^(Daily|Weekly|Custom|Once)$/ })).toHaveLength(4)
  expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked()
  await userEvent.click(screen.getByRole('option', { name: /Lunch/ }))
  await userEvent.click(screen.getByRole('radio', { name: 'Weekly' }))
  await userEvent.click(screen.getByRole('radio', { name: 'Sa' }))
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Lunch', kind: 'meal', time: '13:00', frequency: 'weekly', weekday: 6 })
})

it('other has keywords and can repeat weekly on a chosen day', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByRole('radio', { name: 'Other' }))
  await userEvent.click(screen.getByLabelText('What?'))
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Playtime', 'Bath', 'Grooming', 'Training'])
  await pick('Bath')
  await userEvent.click(screen.getByRole('radio', { name: 'Weekly' }))
  await userEvent.click(screen.getByRole('radio', { name: 'Fr' }))
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Bath', kind: 'custom', time: '12:00', frequency: 'weekly', weekday: 5 })
})

it('medicine is free text with no suggestions and defaults to daily', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByRole('radio', { name: 'Medicine' }))
  await userEvent.click(screen.getByLabelText('What?'))
  expect(screen.queryByRole('listbox')).toBeNull()
  await userEvent.type(screen.getByLabelText('What?'), 'Flea tablet')
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Flea tablet', kind: 'medicine', time: '09:00' })
})

it('custom repeat picks several days, and cannot be saved with none', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByRole('radio', { name: 'Medicine' }))
  await userEvent.type(screen.getByLabelText('What?'), 'Tablet')
  await userEvent.click(screen.getByRole('radio', { name: 'Custom' }))
  const today = new Date().getDay()
  const names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  expect(screen.getByRole('checkbox', { name: names[today] })).toBeChecked() // today preselected
  await userEvent.click(screen.getByRole('checkbox', { name: names[today] })) // clear it
  expect(screen.getByRole('button', { name: 'Add task' })).toBeDisabled()
  await userEvent.click(screen.getByRole('checkbox', { name: 'Fr' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Mo' }))
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Tablet', kind: 'medicine', time: '09:00', frequency: 'custom', weekdays: [1, 5] })
})

it('once saves a single date, defaulting to today', async () => {
  const onSave = setup()
  await userEvent.click(screen.getByRole('radio', { name: 'Other' }))
  await userEvent.type(screen.getByLabelText('What?'), 'Vet pickup')
  await userEvent.click(screen.getByRole('radio', { name: 'Once' }))
  const date = screen.getByLabelText('Date')
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  expect(date).toHaveValue(today)
  await userEvent.clear(date)
  expect(screen.getByRole('button', { name: 'Add task' })).toBeDisabled()
  await userEvent.type(date, '2030-01-15')
  await save()
  expect(onSave).toHaveBeenCalledWith({ title: 'Vet pickup', kind: 'custom', time: '12:00', frequency: 'once', onDate: '2030-01-15' })
})
