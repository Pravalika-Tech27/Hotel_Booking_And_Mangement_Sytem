'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react'
import toast from 'react-hot-toast'
import { useBooking } from '@/context/booking-context'
import { destinations, faqs, hotels } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import { Card, Field, Input, SectionHeading, Textarea } from '../kit'

function PageHeader({ eyebrow, title, description, image }: { eyebrow: string; title: string; description: string; image: string }) {
  return (
    <section className="relative h-72 overflow-hidden md:h-96">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-foreground/20" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end gap-2 px-4 pb-10 text-primary-foreground md:px-6 dark:text-foreground">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h1 className="text-balance text-4xl font-semibold md:text-5xl">{title}</h1>
        <p className="max-w-xl text-pretty opacity-85">{description}</p>
      </div>
    </section>
  )
}

export function DestinationsPage() {
  const { setSearch, hotels: liveHotels } = useBooking()
  const allHotels = liveHotels.length > 0 ? liveHotels : hotels
  return (
    <>
      <PageHeader eyebrow="Explore" title="Destinations" description="Six corners of India, each with stays we'd send our own families to." image="/images/hotel-kerala.png" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:grid-cols-2 md:px-6 lg:grid-cols-3">
        {destinations.map((d) => {
          const list = allHotels.filter((h) => h.city === d.name)
          const from = Math.min(...list.map((h) => h.price))
          return (
            <Link key={d.name} href={`/hotels?destination=${encodeURIComponent(d.name)}`} onClick={() => setSearch({ destination: d.name })} className="group overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={d.image} alt={d.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="flex items-end justify-between gap-3 p-5">
                <div>
                  <h2 className="text-2xl font-semibold">{d.name}</h2>
                  <p className="text-sm text-muted-foreground">{d.tagline}</p>
                </div>
                <p className="text-right text-sm">
                  <span className="block text-muted-foreground">{list.length} stay{list.length === 1 ? '' : 's'}</span>
                  {list.length > 0 && <span className="font-semibold">from {inr(from)}</span>}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export function OffersPage() {
  const { offers } = useBooking()
  return (
    <>
      <PageHeader eyebrow="Save more" title="Offers & coupons" description="Apply any active code at payment. One coupon per booking." image="/images/hotel-goa.png" />
      <div className="mx-auto grid max-w-5xl gap-5 px-4 py-16 md:grid-cols-2 md:px-6">
        {offers.map((o) => {
          const active = o.status === 'Active'
          return (
            <Card key={o.id} className={active ? 'flex flex-col gap-4 p-6' : 'flex flex-col gap-4 p-6 opacity-60'}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{o.name}</h2>
                  <p className="text-sm text-muted-foreground">Valid {formatDate(o.startDate)} – {formatDate(o.endDate)}</p>
                </div>
                <p className="font-serif text-3xl font-semibold text-primary">{o.discountType === 'Percentage' ? `${o.value}%` : inr(o.value)}</p>
              </div>
              <p className="text-sm text-muted-foreground">Minimum booking value {inr(o.minAmount)}</p>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border p-3">
                <span className="font-mono text-lg font-semibold tracking-wider">{o.code}</span>
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => { navigator.clipboard?.writeText(o.code); toast.success(`${o.code} copied`) }}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed"
                >
                  {active ? 'Copy code' : 'Expired'}
                </button>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

export function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="Our story" title="Hospitality, handpicked" description="MadhuPadma began in 2019 with a simple idea: every hotel we list, we've slept in." image="/images/hotel-lobby.png" />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-2 md:px-6">
        <div className="flex flex-col gap-4 leading-relaxed text-muted-foreground">
          <SectionHeading title="Fewer hotels. Better nights." />
          <p>We visit every property before it goes live — checking the mattresses, tasting the breakfast, timing the Wi-Fi. If it doesn&apos;t meet the bar, it doesn&apos;t make the list.</p>
          <p>Today we partner with independent resorts, heritage havelis and business hotels across India, and we pass direct-booking rates straight to our members.</p>
        </div>
        <img src="/images/hotel-restaurant.png" alt="Hotel restaurant with warm lighting" className="aspect-[4/3] w-full rounded-2xl object-cover" />
      </div>
      <div id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 pb-16 md:px-6">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" className="mb-6" />
        <Faq />
      </div>
    </>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-border rounded-2xl border border-border">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <h3>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-5 text-left font-sans text-base font-medium">
              {f.q}
              <ChevronDown className={open === i ? 'size-4 rotate-180 transition' : 'size-4 transition'} />
            </button>
          </h3>
          {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>}
        </div>
      ))}
    </div>
  )
}

interface ContactValues { name: string; email: string; subject: string; message: string }

export function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactValues>()
  return (
    <>
      <PageHeader eyebrow="Get in touch" title="We're here, around the clock" description="Questions about a booking, a group stay or a partnership? Write to us." image="/images/hotel-mumbai.png" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-6 lg:grid-cols-[1fr_20rem]">
        <Card className="p-6 md:p-8">
          <form onSubmit={handleSubmit(() => { toast.success("Message sent — we'll reply within 4 hours."); reset() })} noValidate className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="ct-name" error={errors.name?.message}>
              <Input id="ct-name" {...register('name', { required: 'Name is required' })} />
            </Field>
            <Field label="Email" htmlFor="ct-email" error={errors.email?.message}>
              <Input id="ct-email" type="email" {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
            </Field>
            <Field label="Subject" htmlFor="ct-subject" error={errors.subject?.message} className="sm:col-span-2">
              <Input id="ct-subject" {...register('subject', { required: 'Subject is required' })} />
            </Field>
            <Field label="Message" htmlFor="ct-msg" error={errors.message?.message} className="sm:col-span-2">
              <Textarea id="ct-msg" rows={5} {...register('message', { required: 'Message is required', minLength: { value: 20, message: 'At least 20 characters' } })} />
            </Field>
            <button type="submit" className="h-11 w-fit rounded-xl bg-primary px-6 font-semibold text-primary-foreground">Send message</button>
          </form>
        </Card>
        <div className="flex flex-col gap-4">
          {[
            { icon: Phone, label: 'Call us', value: '+91 80 4718 2200' },
            { icon: Mail, label: 'Email', value: 'hello@madhupadma.in' },
            { icon: MapPin, label: 'Head office', value: '3rd Floor, 80 Feet Road, Indiranagar, Bengaluru 560038' },
          ].map((c) => (
            <Card key={c.label} className="flex gap-4 p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><c.icon className="size-5" /></span>
              <div>
                <p className="text-sm font-semibold">{c.label}</p>
                <p className="text-sm text-muted-foreground">{c.value}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  )
}
