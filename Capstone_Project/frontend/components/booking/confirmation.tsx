'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { CheckCircle2, Download, Printer } from 'lucide-react'
import { useBooking } from '@/context/booking-context'
import { formatDate, inr } from '@/lib/format'
import { Badge, Card, statusTone, Stepper } from '../kit'

export function Confirmation() {
  const { lastBooking: b } = useBooking()

  if (!b) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">No recent booking</h1>
        <Link href="/hotels" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">Find a stay</Link>
      </div>
    )
  }

  const download = () => {
    const lines = [
      'MADHUPADMA — BOOKING INVOICE',
      `Booking ID: ${b.id}`,
      `Hotel: ${b.hotelName}`,
      `Rooms: ${b.roomName}`,
      `Guest: ${b.guestName} <${b.guestEmail}>`,
      `Check-in: ${formatDate(b.checkIn)}`,
      `Check-out: ${formatDate(b.checkOut)}`,
      `Guests: ${b.guests}`,
      `Status: ${b.status}`,
      `Total paid: ${inr(b.amount)}`,
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${b.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <div className="print:hidden"><Stepper step={3} /></div>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-10 flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="size-16 text-success" />
        <h1 className="text-balance text-3xl font-semibold md:text-4xl">{b.status === 'Pending' ? 'Your room is on hold' : 'Your stay is booked!'}</h1>
        <p className="max-w-md text-muted-foreground">A confirmation has been sent to <span className="font-medium text-foreground">{b.guestEmail}</span>.</p>
      </motion.div>

      <Card className="mt-10 p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-border pb-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Booking ID</p>
            <p className="font-mono text-2xl font-semibold">{b.id}</p>
          </div>
          <Badge tone={statusTone(b.status)}>{b.status}</Badge>
        </div>
        <dl className="grid gap-5 py-6 sm:grid-cols-2">
          {[
            ['Hotel', b.hotelName],
            ['Rooms', b.roomName],
            ['Check-in', `${formatDate(b.checkIn)}, 2:00 PM`],
            ['Check-out', `${formatDate(b.checkOut)}, 11:00 AM`],
            ['Lead guest', b.guestName],
            ['Guests', String(b.guests)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between border-t border-border pt-5">
          <span className="font-medium">{b.status === 'Pending' ? 'Due at hotel' : 'Total paid'}</span>
          <span className="text-2xl font-semibold">{inr(b.amount)}</span>
        </div>
      </Card>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <button type="button" onClick={download} className="flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"><Download className="size-4" /> Download invoice</button>
        <button type="button" onClick={() => window.print()} className="flex h-11 items-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold"><Printer className="size-4" /> Print</button>
        <Link href="/dashboard" className="flex h-11 items-center rounded-xl border border-border px-5 text-sm font-semibold">My bookings</Link>
      </div>
    </div>
  )
}
