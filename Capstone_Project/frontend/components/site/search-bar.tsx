'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, MapPin, Search, Users } from 'lucide-react'
import { useBooking } from '@/context/booking-context'
import { destinations } from '@/lib/data'
import { isoOffset } from '@/lib/format'
import { cn } from '@/lib/utils'

const fieldBox = 'flex flex-1 flex-col gap-1 rounded-xl px-4 py-2.5 transition focus-within:bg-muted hover:bg-muted/60'
const fieldLabel = 'flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const fieldInput = 'w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground'

export function SearchBar({ className, compact = false }: { className?: string; compact?: boolean }) {
  const router = useRouter()
  const { search, setSearch } = useBooking()
  const [error, setError] = useState('')
  const [q, setQ] = useState(search)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (q.checkOut <= q.checkIn) {
      setError('Check-out must be after check-in.')
      return
    }
    setError('')
    setSearch(q)
    const params = new URLSearchParams()
    if (q.destination) params.set('destination', q.destination)
    router.push(`/hotels?${params.toString()}`)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className={cn('w-full rounded-2xl border border-border bg-card p-2 text-card-foreground shadow-xl', className)}
    >
      <div className={cn('flex flex-col gap-1 md:flex-row md:items-stretch', compact && 'md:gap-0')}>
        <div className={fieldBox}>
          <label htmlFor="sb-dest" className={fieldLabel}><MapPin className="size-3.5" /> Destination</label>
          <input
            id="sb-dest"
            list="sb-destinations"
            value={q.destination}
            onChange={(e) => setQ({ ...q, destination: e.target.value })}
            placeholder="City or hotel"
            className={fieldInput}
          />
          <datalist id="sb-destinations">
            {destinations.map((d) => <option key={d.name} value={d.name} />)}
          </datalist>
        </div>
        <div className={fieldBox}>
          <label htmlFor="sb-in" className={fieldLabel}><CalendarDays className="size-3.5" /> Check-in</label>
          <input
            id="sb-in"
            type="date"
            min={isoOffset(0)}
            value={q.checkIn}
            onChange={(e) => setQ({ ...q, checkIn: e.target.value })}
            className={fieldInput}
          />
        </div>
        <div className={fieldBox}>
          <label htmlFor="sb-out" className={fieldLabel}><CalendarDays className="size-3.5" /> Check-out</label>
          <input
            id="sb-out"
            type="date"
            min={q.checkIn}
            value={q.checkOut}
            onChange={(e) => setQ({ ...q, checkOut: e.target.value })}
            className={fieldInput}
          />
        </div>
        <fieldset className={fieldBox}>
          <legend className={cn(fieldLabel, 'float-left mb-1 w-full')}><Users className="size-3.5" /> Guests & rooms</legend>
          <div className="flex items-center gap-2 text-sm">
            <label className="sr-only" htmlFor="sb-adults">Adults</label>
            <select id="sb-adults" value={q.adults} onChange={(e) => setQ({ ...q, adults: +e.target.value })} className="bg-transparent font-medium outline-none">
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} adult{n > 1 ? 's' : ''}</option>)}
            </select>
            <label className="sr-only" htmlFor="sb-children">Children</label>
            <select id="sb-children" value={q.children} onChange={(e) => setQ({ ...q, children: +e.target.value })} className="bg-transparent font-medium outline-none">
              {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} child{n === 1 ? '' : 'ren'}</option>)}
            </select>
            <label className="sr-only" htmlFor="sb-rooms">Rooms</label>
            <select id="sb-rooms" value={q.rooms} onChange={(e) => setQ({ ...q, rooms: +e.target.value })} className="bg-transparent font-medium outline-none">
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} room{n > 1 ? 's' : ''}</option>)}
            </select>
          </div>
        </fieldset>
        <button
          type="submit"
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition hover:bg-primary/90 md:h-auto"
        >
          <Search className="size-4" /> Search
        </button>
      </div>
      {error && <p role="alert" className="px-4 pt-2 text-sm text-destructive">{error}</p>}
    </form>
  )
}
