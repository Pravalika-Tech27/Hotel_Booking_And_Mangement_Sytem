'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/context/auth-context'
import { type GuestDetails, useBooking } from '@/context/booking-context'
import { Card, Field, Input, Select, Stepper, Textarea } from '../kit'
import { BookingSummary } from './booking-summary'

export function GuestForm() {
  const router = useRouter()
  const { user } = useAuth()
  const { selection, guest, setGuest, search } = useBooking()
  const { register, handleSubmit, formState: { errors } } = useForm<GuestDetails>({
    defaultValues: guest ?? {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      guests: search.adults + search.children,
      arrivalTime: '14:00',
      requests: '',
    },
  })

  if (selection.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">No rooms selected</h1>
        <p className="text-muted-foreground">Pick a hotel and choose at least one room to start your booking.</p>
        <Link href="/hotels" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground">Browse hotels</Link>
      </div>
    )
  }

  const onSubmit = (data: GuestDetails) => {
    setGuest({ ...data, guests: Number(data.guests) })
    router.push('/payment')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <Stepper step={1} />
      <h1 className="mb-8 mt-6 text-3xl font-semibold md:text-4xl">Who&apos;s checking in?</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <Card className="p-6 md:p-8">
          <form id="guest-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="g-name" error={errors.name?.message} className="sm:col-span-2">
              <Input id="g-name" autoComplete="name" aria-invalid={!!errors.name} {...register('name', { required: 'Full name is required', minLength: { value: 3, message: 'Enter at least 3 characters' } })} />
            </Field>
            <Field label="Email" htmlFor="g-email" error={errors.email?.message}>
              <Input id="g-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
            </Field>
            <Field label="Mobile number" htmlFor="g-phone" error={errors.phone?.message} hint="10-digit Indian mobile">
              <Input id="g-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register('phone', { required: 'Mobile number is required', pattern: { value: /^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/, message: 'Enter a valid Indian mobile number' } })} />
            </Field>
            <Field label="Number of guests" htmlFor="g-guests" error={errors.guests?.message}>
              <Input id="g-guests" type="number" min={1} max={12} {...register('guests', { required: 'Required', min: { value: 1, message: 'At least 1 guest' }, max: { value: 12, message: 'Maximum 12 guests' } })} />
            </Field>
            <Field label="Estimated arrival" htmlFor="g-arrival">
              <Select id="g-arrival" {...register('arrivalTime')}>
                {['12:00', '14:00', '16:00', '18:00', '20:00', '22:00'].map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Special requests (optional)" htmlFor="g-req" hint="Early check-in, high floor, dietary needs…" className="sm:col-span-2">
              <Textarea id="g-req" rows={3} {...register('requests', { maxLength: { value: 400, message: 'Keep it under 400 characters' } })} />
            </Field>
          </form>
        </Card>
        <BookingSummary>
          <button form="guest-form" type="submit" className="h-12 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90">
            Continue to payment
          </button>
        </BookingSummary>
      </div>
    </div>
  )
}
