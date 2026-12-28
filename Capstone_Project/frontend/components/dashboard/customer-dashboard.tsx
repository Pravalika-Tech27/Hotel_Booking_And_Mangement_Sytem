'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Bell, CalendarCheck, Heart, MessageSquare, Trash2, User as UserIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/auth-context'
import { useBooking } from '@/context/booking-context'
import { useUserData } from '@/context/user-data-context'
import { getHotel } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import type { User } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Badge, Card, Field, Input, Modal, StarInput, Stars, statusTone, Textarea } from '../kit'
import { HotelCard } from '../site/hotel-card'
import { withAuth } from '../with-auth'

const tabs = [
  { id: 'bookings', label: 'My bookings', icon: CalendarCheck },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'reviews', label: 'My reviews', icon: MessageSquare },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserIcon },
] as const
type Tab = (typeof tabs)[number]['id']

function Bookings() {
  const { user } = useAuth()
  const { bookings, hotels, updateBookingStatus } = useBooking()
  const { pushNotification } = useUserData()
  const [cancelId, setCancelId] = useState<string | null>(null)
  const mine = bookings.filter((b) => b.guestEmail.toLowerCase() === user?.email.toLowerCase())

  if (mine.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 p-12 text-center">
        <p className="font-serif text-xl font-semibold">No trips yet</p>
        <Link href="/hotels" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Find a stay</Link>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {mine.map((b) => {
        const hotel = hotels.find((h) => h.id === b.hotelId) ?? getHotel(b.hotelId)
        return (
          <Card key={b.id} className="overflow-hidden sm:flex">
            {hotel && <img src={hotel.image} alt="" className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:w-48" />}
            <div className="flex flex-1 flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{b.id}</span>
                  <Badge tone={statusTone(b.status)}>{b.status}</Badge>
                </div>
                <h3 className="text-lg font-semibold">{b.hotelName}</h3>
                <p className="text-sm text-muted-foreground">{b.roomName}</p>
                <p className="text-sm">{formatDate(b.checkIn)} – {formatDate(b.checkOut)} · {b.guests} guests</p>
              </div>
              <div className="flex items-center gap-3 md:flex-col md:items-end">
                <p className="text-lg font-semibold">{inr(b.amount)}</p>
                {(b.status === 'Confirmed' || b.status === 'Pending') && (
                  <button type="button" onClick={() => setCancelId(b.id)} className="rounded-lg border border-destructive/40 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </Card>
        )
      })}
      <Modal open={!!cancelId} onClose={() => setCancelId(null)} title="Cancel this booking?">
        <p className="text-sm leading-relaxed text-muted-foreground">Refunds for eligible bookings reach your original payment method in 5–7 business days.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setCancelId(null)} className="h-10 rounded-lg border border-border px-4 text-sm font-medium">Keep booking</button>
          <button
            type="button"
            onClick={() => {
              if (!cancelId) return
              updateBookingStatus(cancelId, 'Cancelled')
              pushNotification(`Booking ${cancelId} was cancelled.`)
              toast.success('Booking cancelled')
              setCancelId(null)
            }}
            className="h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-primary-foreground"
          >
            Yes, cancel
          </button>
        </div>
      </Modal>
    </div>
  )
}

function Wishlist() {
  const { wishlist } = useUserData()
  const { hotels } = useBooking()
  const saved = wishlist
    .map((id) => hotels.find((h) => h.id === id) ?? getHotel(id))
    .filter((h) => !!h)
  if (saved.length === 0) return <Card className="p-12 text-center text-muted-foreground">Tap the heart on any hotel to save it here.</Card>
  return <div className="grid gap-6 sm:grid-cols-2">{saved.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}</div>
}

function Reviews() {
  const { user } = useAuth()
  const { reviews, updateReview, deleteReview } = useUserData()
  const mine = reviews.filter((r) => r.author === user?.name)
  const [editing, setEditing] = useState<{ id: string; rating: number; body: string } | null>(null)

  if (mine.length === 0) return <Card className="p-12 text-center text-muted-foreground">{"You haven't written any reviews yet."}</Card>
  return (
    <div className="flex flex-col gap-4">
      {mine.map((r) => (
        <Card key={r.id} className="flex flex-col gap-2 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{getHotel(r.hotelId)?.name}</p>
            <Stars value={r.rating} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{r.body}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing({ id: r.id, rating: r.rating, body: r.body })} className="text-sm font-medium text-primary hover:underline">Edit</button>
            <button type="button" onClick={() => { deleteReview(r.id); toast.success('Review deleted') }} className="text-sm font-medium text-destructive hover:underline">Delete</button>
          </div>
        </Card>
      ))}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit review">
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              updateReview(editing.id, { rating: editing.rating, body: editing.body })
              setEditing(null)
              toast.success('Review updated')
            }}
            className="flex flex-col gap-4"
          >
            <StarInput value={editing.rating} onChange={(rating) => setEditing({ ...editing, rating })} />
            <label htmlFor="edit-body" className="sr-only">Review</label>
            <Textarea id="edit-body" rows={4} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
            <button type="submit" className="h-10 rounded-lg bg-primary text-sm font-semibold text-primary-foreground">Save changes</button>
          </form>
        )}
      </Modal>
    </div>
  )
}

function Notifications() {
  const { notifications, markRead, markAllRead, deleteNotification } = useUserData()
  return (
    <Card className="divide-y divide-border">
      <div className="flex items-center justify-between p-4">
        <p className="text-sm font-semibold">{notifications.filter((n) => !n.read).length} unread</p>
        <button type="button" onClick={markAllRead} className="text-sm font-medium text-primary hover:underline">Mark all read</button>
      </div>
      {notifications.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">{"You're all caught up."}</p>}
      {notifications.map((n) => (
        <div key={n.id} className={cn('flex items-start gap-3 p-4', !n.read && 'bg-primary/5')}>
          <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')} aria-hidden />
          <button type="button" onClick={() => markRead(n.id)} className="flex-1 text-left">
            <p className="text-sm">{n.message}</p>
            <p className="text-xs text-muted-foreground">{formatDate(n.date)}</p>
          </button>
          <button type="button" aria-label="Delete notification" onClick={() => deleteNotification(n.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
        </div>
      ))}
    </Card>
  )
}

function Profile() {
  const { user, updateProfile } = useAuth()
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<User>({ defaultValues: user ?? undefined })
  const fields: { key: keyof User; label: string }[] = [
    { key: 'phone', label: 'Mobile' },
    { key: 'address', label: 'Address' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'country', label: 'Country' },
  ]
  return (
    <Card className="p-6 md:p-8">
      <form onSubmit={handleSubmit((d) => { updateProfile(d); toast.success('Profile updated') })} noValidate className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="p-name" error={errors.name?.message}>
          <Input id="p-name" {...register('name', { required: 'Name is required' })} />
        </Field>
        <Field label="Email" htmlFor="p-email" hint="Contact support to change your email">
          <Input id="p-email" disabled {...register('email')} />
        </Field>
        {fields.map((f) => (
          <Field key={f.key} label={f.label} htmlFor={`p-${f.key}`}>
            <Input id={`p-${f.key}`} {...register(f.key)} />
          </Field>
        ))}
        <div className="sm:col-span-2">
          <button type="submit" disabled={!isDirty} className="h-11 rounded-xl bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-50">Save profile</button>
        </div>
      </form>
    </Card>
  )
}

function Dashboard() {
  const { user } = useAuth()
  const { bookings } = useBooking()
  const { wishlist } = useUserData()
  const [tab, setTab] = useState<Tab>('bookings')
  const upcoming = bookings.filter((b) => b.guestEmail.toLowerCase() === user?.email.toLowerCase() && (b.status === 'Confirmed' || b.status === 'Pending')).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Namaste,</p>
          <h1 className="text-3xl font-semibold md:text-4xl">{user?.name}</h1>
        </div>
        <div className="flex gap-3 text-sm">
          <span className="rounded-full bg-secondary px-4 py-2"><span className="font-semibold">{upcoming}</span> upcoming</span>
          <span className="rounded-full bg-secondary px-4 py-2"><span className="font-semibold">{wishlist.length}</span> saved</span>
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
              className={cn('flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition', tab === t.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </nav>
        <section>
          {tab === 'bookings' && <Bookings />}
          {tab === 'wishlist' && <Wishlist />}
          {tab === 'reviews' && <Reviews />}
          {tab === 'notifications' && <Notifications />}
          {tab === 'profile' && <Profile />}
        </section>
      </div>
    </div>
  )
}

export const CustomerDashboard = withAuth(Dashboard)
