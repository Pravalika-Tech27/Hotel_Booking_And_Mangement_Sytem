'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useBooking } from '@/context/booking-context'
import { adminApi } from '@/lib/api'
import { customers as seedCustomers, payments as seedPayments, staffMembers } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import type { Booking, BookingStatus, Customer, Hotel, Offer, Payment, Room, Staff } from '@/lib/types'
import { Badge, Field, Input, Modal, Select, statusTone, Textarea } from '../kit'
import { type Column, DataTable, exportCsv, RowButton } from './data-table'

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
      <Plus className="size-4" /> {label}
    </button>
  )
}

function SaveRow({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex justify-end gap-2 sm:col-span-2">
      <button type="button" onClick={onCancel} className="h-10 rounded-lg border border-border px-4 text-sm font-medium">Cancel</button>
      <button type="submit" className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">Save</button>
    </div>
  )
}

/* ---------- Hotels ---------- */

type HotelForm = Pick<Hotel, 'name' | 'city' | 'address' | 'description' | 'price' | 'category'> & { stars: string }

export function HotelsAdmin({ hotels, setHotels }: { hotels: Hotel[]; setHotels: React.Dispatch<React.SetStateAction<Hotel[]>> }) {
  const [editing, setEditing] = useState<Hotel | 'new' | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<HotelForm>()

  const open = (h: Hotel | 'new') => {
    setEditing(h)
    reset(h === 'new'
      ? { name: '', city: '', address: '', description: '', price: 5000, category: 'Boutique', stars: '4' }
      : { ...h, stars: String(h.stars) })
  }

  const save = async (d: HotelForm) => {
    const patch = { ...d, price: Number(d.price), stars: Number(d.stars) as Hotel['stars'] }
    try {
      if (editing === 'new') {
        const created = await adminApi.createHotel(patch)
        setHotels((prev) => [created, ...prev])
        toast.success('Hotel added')
      } else if (editing) {
        const updated = await adminApi.updateHotel(editing.id, patch)
        setHotels((prev) => prev.map((h) => (h.id === editing.id ? updated : h)))
        toast.success('Hotel updated')
      }
      setEditing(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save hotel')
    }
  }

  const columns: Column<Hotel>[] = [
    { key: 'name', label: 'Hotel', text: (h) => h.name, render: (h) => (
      <div className="flex items-center gap-3">
        <img src={h.image} alt="" className="size-10 rounded-lg object-cover" />
        <span className="font-medium">{h.name}</span>
      </div>
    ) },
    { key: 'city', label: 'City', text: (h) => h.city, render: (h) => h.city },
    { key: 'cat', label: 'Category', text: (h) => h.category, render: (h) => <Badge>{h.category}</Badge> },
    { key: 'stars', label: 'Stars', text: (h) => String(h.stars), render: (h) => `${h.stars} ★` },
    { key: 'price', label: 'From', text: (h) => String(h.price), render: (h) => inr(h.price) },
    { key: 'rooms', label: 'Room types', text: (h) => String(h.rooms.length), render: (h) => h.rooms.length },
  ]

  return (
    <>
      <DataTable
        title="Hotels"
        columns={columns}
        rows={hotels}
        toolbar={<AddButton label="Add hotel" onClick={() => open('new')} />}
        actions={(h) => (
          <>
            <RowButton onClick={() => open(h)}>Edit</RowButton>
            <RowButton tone="danger" onClick={async () => {
              try {
                await adminApi.deleteHotel(h.id)
                setHotels((p) => p.filter((x) => x.id !== h.id))
                toast.success('Hotel removed')
              } catch (err) {
                toast.error(err instanceof Error ? err.message : 'Failed to delete hotel')
              }
            }}>Delete</RowButton>
          </>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add hotel' : 'Edit hotel'} className="max-w-2xl">
        <form onSubmit={handleSubmit(save)} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="h-name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="h-name" {...register('name', { required: 'Required' })} />
          </Field>
          <Field label="City" htmlFor="h-city" error={errors.city?.message}>
            <Input id="h-city" {...register('city', { required: 'Required' })} />
          </Field>
          <Field label="Starting price (₹)" htmlFor="h-price" error={errors.price?.message}>
            <Input id="h-price" type="number" {...register('price', { required: 'Required', min: { value: 500, message: 'Min ₹500' } })} />
          </Field>
          <Field label="Category" htmlFor="h-cat">
            <Select id="h-cat" {...register('category')}>
              {['Resort', 'Heritage', 'Business', 'Boutique', 'Lodge'].map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Stars" htmlFor="h-stars">
            <Select id="h-stars" {...register('stars')}>
              {['3', '4', '5'].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Address" htmlFor="h-addr" className="sm:col-span-2">
            <Input id="h-addr" {...register('address')} />
          </Field>
          <Field label="Description" htmlFor="h-desc" className="sm:col-span-2">
            <Textarea id="h-desc" rows={3} {...register('description')} />
          </Field>
          <SaveRow onCancel={() => setEditing(null)} />
        </form>
      </Modal>
    </>
  )
}

/* ---------- Rooms ---------- */

type RoomRow = Room & { hotelId: string; hotelName: string }

export function RoomsAdmin({ hotels, setHotels }: { hotels: Hotel[]; setHotels: React.Dispatch<React.SetStateAction<Hotel[]>> }) {
  const rows: RoomRow[] = hotels.flatMap((h) => h.rooms.map((r) => ({ ...r, id: `${h.id}:${r.id}`, hotelId: h.id, hotelName: h.name })))
  const update = (row: RoomRow, patch: Partial<Room>) => {
    const roomId = row.id.split(':')[1]
    setHotels((prev) => prev.map((h) => (h.id === row.hotelId ? { ...h, rooms: h.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)) } : h)))
  }
  const columns: Column<RoomRow>[] = [
    { key: 'room', label: 'Room', text: (r) => r.name, render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'hotel', label: 'Hotel', text: (r) => r.hotelName, render: (r) => r.hotelName },
    { key: 'type', label: 'Type', text: (r) => r.type, render: (r) => <Badge>{r.type}</Badge> },
    { key: 'price', label: 'Price / night', text: (r) => String(r.price), render: (r) => inr(r.price) },
    { key: 'avail', label: 'Available', text: (r) => String(r.available), render: (r) => (
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Decrease availability" onClick={() => update(r, { available: Math.max(0, r.available - 1) })} className="size-7 rounded-md border border-border">−</button>
        <span className={r.available === 0 ? 'w-6 text-center font-semibold text-destructive' : 'w-6 text-center font-semibold'}>{r.available}</span>
        <button type="button" aria-label="Increase availability" onClick={() => update(r, { available: r.available + 1 })} className="size-7 rounded-md border border-border">+</button>
      </div>
    ) },
  ]
  return <DataTable title="Rooms" columns={columns} rows={rows} />
}

/* ---------- Bookings ---------- */

export function BookingsAdmin() {
  const { bookings: fallbackBookings, updateBookingStatus } = useBooking()
  const [rows, setRows] = useState<Booking[]>(fallbackBookings)

  useEffect(() => {
    let active = true
    adminApi
      .bookings()
      .then((list) => {
        if (!active) return
        setRows(
          list.map((b: any) => {
            const s = String(b.status || '').toUpperCase()
            const status: BookingStatus =
              s === 'CONFIRMED' ? 'Confirmed' : s === 'CANCELLED' ? 'Cancelled' : s === 'COMPLETED' ? 'Completed' : 'Pending'
            return {
              id: b.id,
              hotelId: b.hotelId,
              hotelName: b.hotelName,
              roomName: b.roomName,
              guestName: b.guestName,
              guestEmail: b.guestEmail,
              checkIn: b.checkIn,
              checkOut: b.checkOut,
              guests: Number(b.guests || 1),
              rooms: Number(b.rooms || 1),
              amount: Number(b.amount || 0),
              status,
              createdAt: b.createdAt || '',
            }
          }),
        )
      })
      .catch(() => {
        if (active) setRows(fallbackBookings)
      })
    return () => { active = false }
  }, [fallbackBookings])

  const statuses: BookingStatus[] = ['Confirmed', 'Pending', 'Completed', 'Cancelled']
  const columns: Column<Booking>[] = [
    { key: 'id', label: 'ID', text: (b) => b.id, render: (b) => <span className="font-mono text-xs">{b.id}</span> },
    { key: 'guest', label: 'Guest', text: (b) => b.guestName, render: (b) => <div><p className="font-medium">{b.guestName}</p><p className="text-xs text-muted-foreground">{b.guestEmail}</p></div> },
    { key: 'hotel', label: 'Hotel', text: (b) => b.hotelName, render: (b) => b.hotelName },
    { key: 'dates', label: 'Stay', text: (b) => `${b.checkIn} to ${b.checkOut}`, render: (b) => `${formatDate(b.checkIn)} – ${formatDate(b.checkOut)}` },
    { key: 'amount', label: 'Amount', text: (b) => String(b.amount), render: (b) => inr(b.amount) },
    { key: 'status', label: 'Status', text: (b) => b.status, render: (b) => (
      <>
        <label htmlFor={`st-${b.id}`} className="sr-only">Status for {b.id}</label>
        <Select id={`st-${b.id}`} value={b.status} onChange={(e) => {
          const next = e.target.value as BookingStatus
          setRows((prev) => prev.map((r) => (r.id === b.id ? { ...r, status: next } : r)))
          updateBookingStatus(b.id, next)
          toast.success(`${b.id} → ${next}`)
        }} className="h-8 w-32 py-0 text-xs">
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </>
    ) },
  ]
  return <DataTable title="Bookings" columns={columns} rows={rows} />
}

/* ---------- Customers ---------- */

export function CustomersAdmin({ customers, setCustomers }: { customers: Customer[]; setCustomers: React.Dispatch<React.SetStateAction<Customer[]>> }) {
  const columns: Column<Customer>[] = [
    { key: 'name', label: 'Name', text: (c) => c.name, render: (c) => <span className="font-medium">{c.name}</span> },
    { key: 'email', label: 'Email', text: (c) => c.email, render: (c) => c.email },
    { key: 'phone', label: 'Phone', text: (c) => c.phone, render: (c) => c.phone },
    { key: 'bookings', label: 'Bookings', text: (c) => String(c.bookings), render: (c) => c.bookings },
    { key: 'status', label: 'Status', text: (c) => (c.blocked ? 'Blocked' : 'Active'), render: (c) => <Badge tone={c.blocked ? 'danger' : 'success'}>{c.blocked ? 'Blocked' : 'Active'}</Badge> },
  ]
  return (
    <DataTable
      title="Customers"
      columns={columns}
      rows={customers}
      actions={(c) => (
        <RowButton tone={c.blocked ? 'default' : 'danger'} onClick={() => { setCustomers((p) => p.map((x) => (x.id === c.id ? { ...x, blocked: !x.blocked } : x))); toast.success(c.blocked ? `${c.name} unblocked` : `${c.name} blocked`) }}>
          {c.blocked ? 'Unblock' : 'Block'}
        </RowButton>
      )}
    />
  )
}

export const initialCustomers = seedCustomers

/* ---------- Staff ---------- */

export function StaffAdmin() {
  const [staff, setStaff] = useState<Staff[]>(staffMembers)
  const [editing, setEditing] = useState<Staff | 'new' | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Staff, 'id'>>()
  const open = (s: Staff | 'new') => {
    setEditing(s)
    reset(s === 'new' ? { name: '', email: '', phone: '', role: 'Receptionist', status: 'Active' } : s)
  }
  const save = (d: Omit<Staff, 'id'>) => {
    if (editing === 'new') setStaff((p) => [{ ...d, id: `s-${Date.now()}` }, ...p])
    else if (editing) setStaff((p) => p.map((s) => (s.id === editing.id ? { ...s, ...d } : s)))
    toast.success('Staff saved')
    setEditing(null)
  }
  const columns: Column<Staff>[] = [
    { key: 'name', label: 'Name', text: (s) => s.name, render: (s) => <span className="font-medium">{s.name}</span> },
    { key: 'role', label: 'Role', text: (s) => s.role, render: (s) => s.role },
    { key: 'email', label: 'Email', text: (s) => s.email, render: (s) => s.email },
    { key: 'phone', label: 'Phone', text: (s) => s.phone, render: (s) => s.phone },
    { key: 'status', label: 'Status', text: (s) => s.status, render: (s) => <Badge tone={statusTone(s.status)}>{s.status}</Badge> },
  ]
  return (
    <>
      <DataTable
        title="Staff"
        columns={columns}
        rows={staff}
        toolbar={<AddButton label="Add staff" onClick={() => open('new')} />}
        actions={(s) => (
          <>
            <RowButton onClick={() => open(s)}>Edit</RowButton>
            <RowButton tone="danger" onClick={() => { setStaff((p) => p.filter((x) => x.id !== s.id)); toast.success('Staff removed') }}>Delete</RowButton>
          </>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add staff member' : 'Edit staff member'}>
        <form onSubmit={handleSubmit(save)} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="s-name" error={errors.name?.message} className="sm:col-span-2">
            <Input id="s-name" {...register('name', { required: 'Required' })} />
          </Field>
          <Field label="Email" htmlFor="s-email" error={errors.email?.message}>
            <Input id="s-email" type="email" {...register('email', { required: 'Required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} />
          </Field>
          <Field label="Phone" htmlFor="s-phone">
            <Input id="s-phone" {...register('phone')} />
          </Field>
          <Field label="Role" htmlFor="s-role">
            <Select id="s-role" {...register('role')}>
              {['Manager', 'Receptionist', 'Housekeeping', 'Concierge'].map((r) => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <Field label="Status" htmlFor="s-status">
            <Select id="s-status" {...register('status')}>
              <option>Active</option><option>Inactive</option>
            </Select>
          </Field>
          <SaveRow onCancel={() => setEditing(null)} />
        </form>
      </Modal>
    </>
  )
}

/* ---------- Payments ---------- */

export function PaymentsAdmin() {
  const [rows, setRows] = useState<Payment[]>(seedPayments)

  useEffect(() => {
    let active = true
    adminApi
      .payments()
      .then((list) => {
        if (!active) return
        setRows(
          list.map((p: any) => {
            const s = String(p.status || '').toUpperCase()
            const status: Payment['status'] =
              s === 'PAID' ? 'Paid' : s === 'FAILED' ? 'Failed' : s === 'REFUNDED' ? 'Refunded' : 'Pending'
            const m = String(p.method || 'Card').toUpperCase()
            const method: Payment['method'] =
              m === 'UPI' ? 'UPI' : m === 'NETBANKING' ? 'Net Banking' : m === 'HOTEL' ? 'Pay at Hotel' : 'Card'
            return {
              id: p.id,
              bookingRef: p.bookingId || p.id,
              customer: p.userId || 'Guest',
              amount: Number(p.amount || 0),
              method,
              status,
              date: (p.createdAt || '').slice(0, 10),
            }
          }),
        )
      })
      .catch(() => {
        // Keep seeded rows if unavailable
      })
    return () => { active = false }
  }, [])

  const columns: Column<Payment>[] = [
    { key: 'ref', label: 'Booking', text: (p) => p.bookingRef, render: (p) => <span className="font-mono text-xs">{p.bookingRef}</span> },
    { key: 'cust', label: 'Customer', text: (p) => p.customer, render: (p) => p.customer },
    { key: 'method', label: 'Method', text: (p) => p.method, render: (p) => p.method },
    { key: 'date', label: 'Date', text: (p) => p.date, render: (p) => formatDate(p.date) },
    { key: 'amount', label: 'Amount', text: (p) => String(p.amount), render: (p) => <span className="font-semibold">{inr(p.amount)}</span> },
    { key: 'status', label: 'Status', text: (p) => p.status, render: (p) => <Badge tone={statusTone(p.status)}>{p.status}</Badge> },
  ]
  return <DataTable title="Payments" columns={columns} rows={rows} />
}

/* ---------- Offers ---------- */

export function OffersAdmin() {
  const { offers, setOffers } = useBooking()
  const [editing, setEditing] = useState<Offer | 'new' | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Offer, 'id'>>()
  const open = (o: Offer | 'new') => {
    setEditing(o)
    reset(o === 'new' ? { name: '', code: '', discountType: 'Percentage', value: 10, minAmount: 5000, startDate: '2026-12-27', endDate: '2027-03-31', status: 'Active' } : o)
  }
  const save = (d: Omit<Offer, 'id'>) => {
    const clean = { ...d, code: d.code.toUpperCase().trim(), value: Number(d.value), minAmount: Number(d.minAmount) }
    if (editing === 'new') setOffers((p) => [{ ...clean, id: `o-${Date.now()}` }, ...p])
    else if (editing) setOffers((p) => p.map((o) => (o.id === editing.id ? { ...o, ...clean } : o)))
    toast.success('Offer saved')
    setEditing(null)
  }
  const columns: Column<Offer>[] = [
    { key: 'name', label: 'Offer', text: (o) => o.name, render: (o) => <span className="font-medium">{o.name}</span> },
    { key: 'code', label: 'Code', text: (o) => o.code, render: (o) => <span className="font-mono">{o.code}</span> },
    { key: 'disc', label: 'Discount', text: (o) => `${o.value}`, render: (o) => (o.discountType === 'Percentage' ? `${o.value}%` : inr(o.value)) },
    { key: 'min', label: 'Min. amount', text: (o) => String(o.minAmount), render: (o) => inr(o.minAmount) },
    { key: 'valid', label: 'Valid', text: (o) => `${o.startDate} to ${o.endDate}`, render: (o) => `${formatDate(o.startDate)} – ${formatDate(o.endDate)}` },
    { key: 'status', label: 'Status', text: (o) => o.status, render: (o) => <Badge tone={statusTone(o.status)}>{o.status}</Badge> },
  ]
  return (
    <>
      <DataTable
        title="Offers"
        columns={columns}
        rows={offers}
        toolbar={<AddButton label="New offer" onClick={() => open('new')} />}
        actions={(o) => (
          <>
            <RowButton onClick={() => open(o)}>Edit</RowButton>
            <RowButton tone="danger" onClick={() => { setOffers((p) => p.filter((x) => x.id !== o.id)); toast.success('Offer deleted') }}>Delete</RowButton>
          </>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'New offer' : 'Edit offer'} className="max-w-2xl">
        <form onSubmit={handleSubmit(save)} noValidate className="grid gap-4 sm:grid-cols-2">
          <Field label="Offer name" htmlFor="o-name" error={errors.name?.message}>
            <Input id="o-name" {...register('name', { required: 'Required' })} />
          </Field>
          <Field label="Coupon code" htmlFor="o-code" error={errors.code?.message}>
            <Input id="o-code" className="font-mono uppercase" {...register('code', { required: 'Required', pattern: { value: /^[A-Za-z0-9]{4,15}$/, message: '4–15 letters or numbers' } })} />
          </Field>
          <Field label="Discount type" htmlFor="o-type">
            <Select id="o-type" {...register('discountType')}><option>Percentage</option><option>Flat</option></Select>
          </Field>
          <Field label="Value" htmlFor="o-value" error={errors.value?.message}>
            <Input id="o-value" type="number" {...register('value', { required: 'Required', min: { value: 1, message: 'Must be positive' } })} />
          </Field>
          <Field label="Minimum booking (₹)" htmlFor="o-min">
            <Input id="o-min" type="number" {...register('minAmount')} />
          </Field>
          <Field label="Status" htmlFor="o-status">
            <Select id="o-status" {...register('status')}><option>Active</option><option>Inactive</option></Select>
          </Field>
          <Field label="Start date" htmlFor="o-start">
            <Input id="o-start" type="date" {...register('startDate')} />
          </Field>
          <Field label="End date" htmlFor="o-end">
            <Input id="o-end" type="date" {...register('endDate')} />
          </Field>
          <SaveRow onCancel={() => setEditing(null)} />
        </form>
      </Modal>
    </>
  )
}

/* ---------- Reports ---------- */

export function ReportsAdmin({ hotels }: { hotels: Hotel[] }) {
  const { bookings } = useBooking()
  const byHotel = hotels.map((h) => {
    const list = bookings.filter((b) => b.hotelId === h.id && b.status !== 'Cancelled')
    return { id: h.id, hotel: h.name, city: h.city, bookings: list.length, revenue: list.reduce((n, b) => n + b.amount, 0) }
  })
  type Row = (typeof byHotel)[number]
  const max = Math.max(1, ...byHotel.map((r) => r.revenue))
  const columns: Column<Row>[] = [
    { key: 'hotel', label: 'Hotel', text: (r) => r.hotel, render: (r) => <span className="font-medium">{r.hotel}</span> },
    { key: 'city', label: 'City', text: (r) => r.city, render: (r) => r.city },
    { key: 'bookings', label: 'Bookings', text: (r) => String(r.bookings), render: (r) => r.bookings },
    { key: 'revenue', label: 'Revenue', text: (r) => String(r.revenue), render: (r) => (
      <div className="flex items-center gap-3">
        <div className="h-2 w-28 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(r.revenue / max) * 100}%` }} /></div>
        {inr(r.revenue)}
      </div>
    ) },
  ]
  return (
    <div className="flex flex-col gap-4">
      <DataTable
        title="Revenue by hotel"
        columns={columns}
        rows={byHotel}
        toolbar={
          <button type="button" onClick={() => exportCsv('all-bookings.csv', [
            { key: 'id', label: 'Booking ID', text: (b: Booking) => b.id, render: () => null },
            { key: 'g', label: 'Guest', text: (b: Booking) => b.guestName, render: () => null },
            { key: 'h', label: 'Hotel', text: (b: Booking) => b.hotelName, render: () => null },
            { key: 'ci', label: 'Check-in', text: (b: Booking) => b.checkIn, render: () => null },
            { key: 'co', label: 'Check-out', text: (b: Booking) => b.checkOut, render: () => null },
            { key: 'a', label: 'Amount', text: (b: Booking) => String(b.amount), render: () => null },
            { key: 's', label: 'Status', text: (b: Booking) => b.status, render: () => null },
          ], bookings)} className="h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
            Export all bookings
          </button>
        }
      />
    </div>
  )
}
