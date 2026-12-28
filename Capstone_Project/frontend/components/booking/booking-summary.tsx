'use client'

import { useBooking } from '@/context/booking-context'
import { getHotel } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import { Card } from '../kit'

export function BookingSummary({ children }: { children?: React.ReactNode }) {
  const { hotelId, selection, search, totals, coupon, draftId } = useBooking()
  const hotel = hotelId ? getHotel(hotelId) : undefined
  if (!hotel) return null

  return (
    <Card className="sticky top-24 flex flex-col gap-4 overflow-hidden">
      <img src={hotel.image} alt={hotel.name} className="aspect-[16/9] w-full object-cover" />
      <div className="flex flex-col gap-4 px-6 pb-6">
        <div>
          <p className="text-xs text-muted-foreground">Booking ref {draftId}</p>
          <h2 className="text-xl font-semibold">{hotel.name}</h2>
          <p className="text-sm text-muted-foreground">{hotel.city}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted p-3 text-sm">
          <div><p className="text-xs text-muted-foreground">Check-in</p><p className="font-medium">{formatDate(search.checkIn)}</p></div>
          <div><p className="text-xs text-muted-foreground">Check-out</p><p className="font-medium">{formatDate(search.checkOut)}</p></div>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm">
          {selection.map((s) => (
            <li key={s.room.id} className="flex justify-between gap-2">
              <span>{s.quantity}× {s.room.name} · {totals.nights}n</span>
              <span>{inr(s.room.price * s.quantity * totals.nights)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{inr(totals.subtotal)}</dd></div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-success"><dt>Discount ({coupon?.code})</dt><dd>−{inr(totals.discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-muted-foreground">Taxes & fees</dt><dd>{inr(totals.tax)}</dd></div>
          <div className="mt-1 flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{inr(totals.total)}</dd></div>
        </dl>
        {children}
      </div>
    </Card>
  )
}
