'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Bath, BedDouble, Car, Check, Dumbbell, MapPin, Minus, Plus, Sparkles, Utensils, Users, Waves, Wifi, Wind, Wine } from 'lucide-react'
import { Navigation, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/auth-context'
import { useBooking } from '@/context/booking-context'
import { useUserData } from '@/context/user-data-context'
import { amenityLabels } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import type { Amenity, Hotel } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Badge, Card, StarInput, Stars, Textarea } from '../kit'
import { WishlistButton } from '../site/hotel-card'
import { HotelMap } from '../site/hotel-map'

const amenityIcons: Record<Amenity, typeof Wifi> = {
  wifi: Wifi, pool: Waves, restaurant: Utensils, parking: Car, ac: Wind, spa: Sparkles, gym: Dumbbell, bar: Wine,
}

const tabs = ['Overview', 'Rooms', 'Reviews', 'Location', 'Policies'] as const

export function HotelDetails({ hotel }: { hotel: Hotel }) {
  const router = useRouter()
  const { user } = useAuth()
  const { search, selection, hotelId, selectRoom, addRoom, removeRoom, totals } = useBooking()
  const { reviews, addReview } = useUserData()
  const hotelReviews = reviews.filter((r) => r.hotelId === hotel.id)
  const mySelection = hotelId === hotel.id ? selection : []
  const [rating, setRating] = useState(5)
  const [body, setBody] = useState('')

  const qty = (roomId: string) => mySelection.find((s) => s.room.id === roomId)?.quantity ?? 0

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (body.trim().length < 10) {
      toast.error('Please write at least 10 characters.')
      return
    }
    addReview({ hotelId: hotel.id, author: user.name, rating, title: body.trim().split(/[.!?]/)[0].slice(0, 40), body: body.trim() })
    setBody('')
    toast.success('Thanks for your review!')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
        <Link href="/hotels" className="hover:text-foreground">Hotels</Link> <span aria-hidden>/</span>{' '}
        <Link href={`/hotels?destination=${hotel.city}`} className="hover:text-foreground">{hotel.city}</Link> <span aria-hidden>/</span>{' '}
        <span className="text-foreground">{hotel.name}</span>
      </nav>

      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Stars value={hotel.stars} />
            <Badge tone="primary">{hotel.category}</Badge>
            {hotel.freeCancellation && <Badge tone="success">Free cancellation</Badge>}
          </div>
          <h1 className="text-balance text-3xl font-semibold md:text-5xl">{hotel.name}</h1>
          <p className="flex items-center gap-1.5 text-muted-foreground"><MapPin className="size-4" /> {hotel.address}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold">{hotel.rating >= 4.7 ? 'Exceptional' : 'Excellent'}</p>
            <p className="text-xs text-muted-foreground">{hotel.reviewCount.toLocaleString('en-IN')} reviews</p>
          </div>
          <span className="rounded-lg bg-primary px-2.5 py-1.5 text-lg font-semibold text-primary-foreground">{hotel.rating.toFixed(1)}</span>
          <WishlistButton hotel={hotel} className="border border-border" />
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl">
        <Swiper modules={[Navigation, Pagination]} navigation pagination={{ clickable: true }} loop className="aspect-[16/9] md:aspect-[21/9]">
          {hotel.gallery.map((src, i) => (
            <SwiperSlide key={src + i}>
              <img src={src} alt={`${hotel.name} photo ${i + 1}`} className="h-full w-full object-cover" />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <nav aria-label="Sections" className="sticky top-16 z-20 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-border bg-background/95 px-4 backdrop-blur md:-mx-6 md:px-6">
        {tabs.map((t) => (
          <a key={t} href={`#${t.toLowerCase()}`} className="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-medium text-muted-foreground hover:border-primary hover:text-foreground">{t}</a>
        ))}
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-14">
          <section id="overview" className="scroll-mt-32">
            <h2 className="mb-3 text-2xl font-semibold">About this stay</h2>
            <p className="max-w-prose leading-relaxed text-muted-foreground">{hotel.description}</p>
            <h3 className="mb-4 mt-8 font-sans text-base font-semibold">Popular amenities</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {hotel.amenities.map((a) => {
                const Icon = amenityIcons[a]
                return (
                  <li key={a} className="flex items-center gap-2.5 rounded-xl border border-border p-3 text-sm">
                    <Icon className="size-4 text-primary" /> {amenityLabels[a]}
                  </li>
                )
              })}
            </ul>
          </section>

          <section id="rooms" className="scroll-mt-32">
            <h2 className="mb-1 text-2xl font-semibold">Choose your room</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              {formatDate(search.checkIn)} – {formatDate(search.checkOut)} · {totals.nights} night{totals.nights > 1 ? 's' : ''} · {search.adults + search.children} guests
            </p>
            <div className="flex flex-col gap-4">
              {hotel.rooms.map((room) => {
                const q = qty(room.id)
                return (
                  <Card key={room.id} className={cn('overflow-hidden sm:flex', q > 0 && 'ring-2 ring-primary')}>
                    <img src={room.image} alt={room.name} className="aspect-[4/3] w-full object-cover sm:w-56" />
                    <div className="flex flex-1 flex-col gap-3 p-5 md:flex-row md:justify-between">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold">{room.name}</h3>
                          <Badge>{room.type}</Badge>
                        </div>
                        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{room.description}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><BedDouble className="size-3.5" /> {room.bedType}</span>
                          <span className="flex items-center gap-1"><Users className="size-3.5" /> Sleeps {room.capacity}</span>
                          <span className="flex items-center gap-1"><Bath className="size-3.5" /> {room.amenities.slice(0, 3).join(' · ')}</span>
                        </div>
                        <p className={cn('text-xs font-medium', room.available <= 2 ? 'text-destructive' : 'text-success')}>
                          {room.available <= 2 ? `Only ${room.available} left!` : `${room.available} rooms available`}
                        </p>
                      </div>
                      <div className="flex flex-row items-end justify-between gap-3 md:flex-col md:items-end">
                        <div className="md:text-right">
                          <p className="text-xl font-semibold">{inr(room.price)}</p>
                          <p className="text-xs text-muted-foreground">per night</p>
                        </div>
                        {q === 0 ? (
                          <button type="button" onClick={() => { selectRoom(hotel.id, room); toast.success(`${room.name} added`) }} className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                            Select room
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 rounded-lg border border-border p-1">
                            <button type="button" aria-label={`Remove one ${room.name}`} onClick={() => removeRoom(room.id)} className="flex size-8 items-center justify-center rounded-md hover:bg-muted"><Minus className="size-4" /></button>
                            <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{q}</span>
                            <button type="button" aria-label={`Add one ${room.name}`} disabled={q >= room.available} onClick={() => addRoom(room.id)} className="flex size-8 items-center justify-center rounded-md hover:bg-muted disabled:opacity-40"><Plus className="size-4" /></button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </section>

          <section id="reviews" className="scroll-mt-32">
            <h2 className="mb-6 text-2xl font-semibold">Guest reviews</h2>
            <div className="flex flex-col gap-4">
              {hotelReviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet — be the first.</p>}
              {hotelReviews.map((r) => (
                <article key={r.id} className="rounded-2xl border border-border p-5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary">{r.author.charAt(0)}</span>
                      <div>
                        <p className="text-sm font-semibold">{r.author}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(r.date)}</p>
                      </div>
                    </div>
                    <Stars value={r.rating} />
                  </div>
                  <p className="font-medium">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                </article>
              ))}
            </div>
            {user ? (
              <form onSubmit={submitReview} className="mt-6 flex flex-col gap-3 rounded-2xl bg-muted p-5">
                <p className="text-sm font-semibold">Write a review</p>
                <StarInput value={rating} onChange={setRating} />
                <label htmlFor="review-body" className="sr-only">Your review</label>
                <Textarea id="review-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="How was your stay?" rows={3} />
                <button type="submit" className="h-10 w-fit rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">Post review</button>
              </form>
            ) : (
              <p className="mt-6 text-sm text-muted-foreground">
                <Link href={`/login?next=/hotels/${hotel.id}`} className="font-semibold text-primary hover:underline">Sign in</Link> to write a review.
              </p>
            )}
          </section>

          <section id="location" className="scroll-mt-32">
            <h2 className="mb-4 text-2xl font-semibold">Location</h2>
            <div className="h-80 overflow-hidden rounded-2xl border border-border">
              <HotelMap hotels={[hotel]} />
            </div>
          </section>

          <section id="policies" className="scroll-mt-32">
            <h2 className="mb-4 text-2xl font-semibold">House policies</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ['Check-in', 'From 2:00 PM'],
                ['Check-out', 'Until 11:00 AM'],
                ['Cancellation', hotel.freeCancellation ? 'Free up to 48 hours before check-in' : 'Non-refundable within 7 days of arrival'],
                ['Children', 'Under 6 stay free using existing bedding'],
                ['Pets', 'Not allowed'],
                ['ID', 'Government photo ID required for all adults'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border p-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
                  <dd className="mt-1 text-sm">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside aria-label="Booking summary">
          <Card className="sticky top-32 flex flex-col gap-4 p-6 shadow-sm">
            <div>
              <p className="text-xs text-muted-foreground">From</p>
              <p className="text-2xl font-semibold">{inr(hotel.price)} <span className="text-sm font-normal text-muted-foreground">/ night</span></p>
            </div>
            <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-border text-sm">
              <div className="border-r border-border p-3"><p className="text-xs text-muted-foreground">Check-in</p><p className="font-medium">{formatDate(search.checkIn)}</p></div>
              <div className="p-3"><p className="text-xs text-muted-foreground">Check-out</p><p className="font-medium">{formatDate(search.checkOut)}</p></div>
            </div>
            {mySelection.length === 0 ? (
              <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Select a room below to see your total.</p>
            ) : (
              <>
                <ul className="flex flex-col gap-2 text-sm">
                  {mySelection.map((s) => (
                    <li key={s.room.id} className="flex justify-between gap-2">
                      <span className="flex items-center gap-1.5"><Check className="size-3.5 text-success" /> {s.quantity}× {s.room.name}</span>
                      <span>{inr(s.room.price * s.quantity * totals.nights)}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
                  <div className="flex justify-between text-muted-foreground"><span>Taxes & fees (12%)</span><span>{inr(totals.tax)}</span></div>
                  <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{inr(totals.total)}</span></div>
                </div>
              </>
            )}
            <button
              type="button"
              disabled={mySelection.length === 0}
              onClick={() => router.push('/booking')}
              className="h-12 rounded-xl bg-primary font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reserve now
            </button>
            <p className="text-center text-xs text-muted-foreground">{"You won't be charged yet"}</p>
          </Card>
        </aside>
      </div>
    </div>
  )
}
