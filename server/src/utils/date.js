export function localDateString(timeZone = 'UTC', date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return `${values.year}-${values.month}-${values.day}`
}
export function weekdayISO(dateString) {
  const [y,m,d] = dateString.split('-').map(Number)
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  return day === 0 ? 7 : day
}
export function isLastDayOfMonth(dateString) {
  const [y,m,d] = dateString.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate() === d
}
export function isWithinHabitDates(habit, dateString) {
  return dateString >= habit.startDate && (!habit.endDate || dateString <= habit.endDate)
}
export function isScheduled(habit, dateString) {
  if (!isWithinHabitDates(habit, dateString) || habit.status !== 'active') return false
  if (habit.frequency === 'daily') return true
  if (habit.frequency === 'weekly') return (habit.schedule?.weekdays || []).includes(weekdayISO(dateString))
  if (habit.frequency === 'monthly') {
    const day = Number(dateString.slice(-2))
    return (habit.schedule?.monthDays || []).includes(day) ||
      (habit.schedule?.monthlyLastDay && isLastDayOfMonth(dateString))
  }
  return false
}
