'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { Bell, Check, LogOut, Menu, Moon, Sun, Trash2, User as UserIcon, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/auth-context'
import { useTheme } from '@/context/theme-context'
import { useUserData } from '@/context/user-data-context'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const links = [
  { href: '/', label: 'Home' },
  { href: '/hotels', label: 'Hotels' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/offers', label: 'Offers' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { notifications, markRead, markAllRead, deleteNotification } = useUserData()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const unread = notifications.filter((n) => !n.read).length

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  const handleLogout = () => {
    logout()
    toast.success('Signed out')
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive(l.href) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setBellOpen((o) => !o)}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              aria-expanded={bellOpen}
              className="relative rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Bell className="size-5" />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                  {unread}
                </span>
              )}
            </button>
            <AnimatePresence>
              {bellOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <p className="text-sm font-semibold">Notifications</p>
                    <button type="button" onClick={markAllRead} className="text-xs font-medium text-primary hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <ul className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 && (
                      <li className="px-4 py-6 text-center text-sm text-muted-foreground">You&apos;re all caught up.</li>
                    )}
                    {notifications.map((n) => (
                      <li key={n.id} className={cn('flex gap-3 border-b border-border/60 px-4 py-3 last:border-0', !n.read && 'bg-primary/5')}>
                        <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')} />
                        <div className="flex-1">
                          <p className="text-sm leading-relaxed">{n.message}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{n.date}</p>
                        </div>
                        <div className="flex flex-col gap-1">
                          {!n.read && (
                            <button type="button" onClick={() => markRead(n.id)} aria-label="Mark as read" className="rounded p-1 text-muted-foreground hover:bg-muted">
                              <Check className="size-3.5" />
                            </button>
                          )}
                          <button type="button" onClick={() => deleteNotification(n.id)} aria-label="Delete notification" className="rounded p-1 text-muted-foreground hover:bg-muted">
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 text-sm font-medium hover:bg-muted"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {user.name.charAt(0)}
                </span>
                {user.name.split(' ')[0]}
              </Link>
              <button type="button" onClick={handleLogout} aria-label="Sign out" className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                <LogOut className="size-5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium hover:bg-muted">
                Sign in
              </Link>
              <Link href="/register" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-full p-2 text-foreground hover:bg-muted lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-foreground/40" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="absolute right-0 top-0 flex h-full w-72 flex-col gap-6 bg-card p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-2 hover:bg-muted">
                  <X className="size-5" />
                </button>
              </div>
              <ul className="flex flex-col gap-1">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn('block rounded-lg px-3 py-2.5 font-medium', isActive(l.href) ? 'bg-primary/10 text-primary' : 'hover:bg-muted')}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-2">
                {user ? (
                  <>
                    <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={() => setMobileOpen(false)} className="flex items-center justify-center gap-2 rounded-lg border border-border py-2.5 font-medium">
                      <UserIcon className="size-4" /> My account
                    </Link>
                    <button type="button" onClick={() => { setMobileOpen(false); handleLogout() }} className="rounded-lg bg-muted py-2.5 font-medium">
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg border border-border py-2.5 text-center font-medium">Sign in</Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)} className="rounded-lg bg-primary py-2.5 text-center font-medium text-primary-foreground">Register</Link>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
