'use client'

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BedDouble, CalendarCheck, IndianRupee, Users } from 'lucide-react'
import { useBooking } from '@/context/booking-context'
import { monthlyStats } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import type { Hotel } from '@/lib/types'
import { Badge, Card, statusTone } from '../kit'

const axis = { fontSize: 12, fill: 'var(--muted-foreground)' }

export function Overview({ hotels, customerCount }: { hotels: Hotel[]; customerCount: number }) {
  const { bookings } = useBooking()
  const active = bookings.filter((b) => b.status !== 'Cancelled')
  const revenue = active.reduce((n, b) => n + b.amount, 0)
  const totalRooms = hotels.reduce((n, h) => n + h.rooms.reduce((m, r) => m + r.available, 0), 0)

  const kpis = [
    { label: 'Total bookings', value: bookings.length.toString(), icon: CalendarCheck },
    { label: 'Revenue (live)', value: inr(revenue), icon: IndianRupee },
    { label: 'Rooms available', value: totalRooms.toString(), icon: BedDouble },
    { label: 'Customers', value: customerCount.toString(), icon: Users },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="flex items-center gap-4 p-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary"><k.icon className="size-5" /></span>
            <div>
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-xl font-semibold">{k.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-sans text-base font-semibold">Monthly revenue</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats} margin={{ left: 8, right: 8 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(v) => inr(Number(v))} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-sans text-base font-semibold">Bookings per month</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'var(--muted)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="bookings" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="border-b border-border p-4 font-sans text-base font-semibold">Recent bookings</h2>
        <ul className="divide-y divide-border">
          {bookings.slice(0, 5).map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <div>
                <p className="font-medium">{b.guestName} <span className="font-mono text-xs text-muted-foreground">{b.id}</span></p>
                <p className="text-muted-foreground">{b.hotelName} · {formatDate(b.checkIn)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{inr(b.amount)}</span>
                <Badge tone={statusTone(b.status)}>{b.status}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
