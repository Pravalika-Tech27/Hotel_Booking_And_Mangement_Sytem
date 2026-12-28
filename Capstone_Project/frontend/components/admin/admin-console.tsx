'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BarChart3, BedDouble, Building2, CalendarCheck, CreditCard, LayoutDashboard, LogOut, Menu, Moon, Sun, Tag, UserCog, Users, X } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { useBooking } from '@/context/booking-context'
import { useTheme } from '@/context/theme-context'
import type { Customer } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Logo } from '../site/logo'
import { withAuth } from '../with-auth'
import { Overview } from './overview'
import { BookingsAdmin, CustomersAdmin, HotelsAdmin, initialCustomers, OffersAdmin, PaymentsAdmin, ReportsAdmin, RoomsAdmin, StaffAdmin } from './sections'

const nav = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'staff', label: 'Staff', icon: UserCog },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
] as const
type Section = (typeof nav)[number]['id']

function Console() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const { hotels, setHotels } = useBooking()
  const { theme, toggleTheme } = useTheme()
  const [section, setSection] = useState<Section>('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers)
  const current = nav.find((n) => n.id === section)!

  const Sidebar = (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {nav.map((n) => (
        <button
          key={n.id}
          type="button"
          aria-current={section === n.id ? 'page' : undefined}
          onClick={() => { setSection(n.id); setMenuOpen(false) }}
          className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition', section === n.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}
        >
          <n.icon className="size-4" /> {n.label}
        </button>
      ))}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-8 border-r border-border bg-card p-5 lg:flex">
        <Logo />
        {Sidebar}
        <Link href="/" className="mt-auto text-sm text-muted-foreground hover:text-foreground">← Back to site</Link>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-foreground/40" onClick={() => setMenuOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col gap-8 bg-card p-5">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X className="size-5" /></button>
            </div>
            {Sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className="lg:hidden"><Menu className="size-5" /></button>
            <h1 className="font-sans text-lg font-semibold">{current.label}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleTheme} aria-label="Toggle dark mode" className="flex size-9 items-center justify-center rounded-lg hover:bg-muted">
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <span className="hidden text-sm text-muted-foreground sm:inline">{user?.name}</span>
            <button type="button" onClick={() => { logout(); router.push('/admin/login') }} className="flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted">
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </header>
        <main id="main" className="flex-1 p-4 md:p-8">
          {section === 'overview' && <Overview hotels={hotels} customerCount={customers.length} />}
          {section === 'hotels' && <HotelsAdmin hotels={hotels} setHotels={setHotels} />}
          {section === 'rooms' && <RoomsAdmin hotels={hotels} setHotels={setHotels} />}
          {section === 'bookings' && <BookingsAdmin />}
          {section === 'customers' && <CustomersAdmin customers={customers} setCustomers={setCustomers} />}
          {section === 'staff' && <StaffAdmin />}
          {section === 'payments' && <PaymentsAdmin />}
          {section === 'offers' && <OffersAdmin />}
          {section === 'reports' && <ReportsAdmin hotels={hotels} />}
        </main>
      </div>
    </div>
  )
}

export const AdminConsole = withAuth(Console, 'admin')
