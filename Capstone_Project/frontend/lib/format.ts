export const inr = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

export const formatDate = (iso: string) =>
  iso
    ? new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—'

export function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 1
  const diff =
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000
  return Math.max(1, Math.round(diff))
}

export function isoOffset(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}
