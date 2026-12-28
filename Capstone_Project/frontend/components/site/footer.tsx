'use client'

import Link from 'next/link'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Logo } from './logo'

const columns = [
  {
    title: 'Explore',
    links: [
      { href: '/hotels', label: 'All hotels' },
      { href: '/destinations', label: 'Destinations' },
      { href: '/offers', label: 'Offers' },
      { href: '/about', label: 'About us' },
    ],
  },
  {
    title: 'Support',
    links: [
      { href: '/contact', label: 'Help centre' },
      { href: '/about#faq', label: 'FAQs' },
      { href: '/dashboard', label: 'My bookings' },
      { href: '/admin/login', label: 'Hotel partners' },
    ],
  },
]

export function Footer() {
  const { register, handleSubmit, reset, formState } = useForm<{ email: string }>()
  const onSubmit = () => {
    toast.success('Subscribed! Watch your inbox for deals.')
    reset()
  }

  return (
    <footer className="mt-24 bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-2 md:px-6 lg:grid-cols-5">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Logo className="[&_span:last-child]:text-sidebar-foreground" />
          <p className="max-w-sm text-sm leading-relaxed text-sidebar-foreground/70">
            Handpicked stays across India — from backwater cottages to palace courtyards. Book in minutes, manage everything in one place.
          </p>
          <ul className="flex flex-col gap-2 text-sm text-sidebar-foreground/80">
            <li className="flex items-center gap-2"><MapPin className="size-4" /> Electronic City, Bengaluru 560100</li>
            <li className="flex items-center gap-2"><Phone className="size-4" /> +91 80 4000 2026</li>
            <li className="flex items-center gap-2"><Mail className="size-4" /> hello@madhupadma.in</li>
          </ul>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="flex flex-col gap-3">
            <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-sidebar-primary">{col.title}</h3>
            <ul className="flex flex-col gap-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sidebar-foreground/80 hover:text-sidebar-foreground">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="flex flex-col gap-3">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-sidebar-primary">Newsletter</h3>
          <p className="text-sm text-sidebar-foreground/70">Member-only rates, once a month.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2" noValidate>
            <label htmlFor="newsletter" className="sr-only">Email address</label>
            <input
              id="newsletter"
              type="email"
              placeholder="you@example.com"
              aria-invalid={!!formState.errors.email}
              {...register('email', { required: true, pattern: /^\S+@\S+\.\S+$/ })}
              className="h-10 rounded-lg border border-sidebar-border bg-sidebar-accent px-3 text-sm text-sidebar-foreground placeholder:text-sidebar-foreground/50 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            />
            {formState.errors.email && <p className="text-xs text-sidebar-primary">Enter a valid email.</p>}
            <button type="submit" className="h-10 rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground hover:opacity-90">
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-sidebar-foreground/60 md:flex-row md:px-6">
          <p>© 2026 MadhuPadma. All rights reserved.</p>
          <p>Privacy · Terms · Cookie preferences</p>
        </div>
      </div>
    </footer>
  )
}
