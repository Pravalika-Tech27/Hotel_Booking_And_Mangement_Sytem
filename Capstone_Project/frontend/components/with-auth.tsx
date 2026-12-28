'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/auth-context'
import type { User } from '@/lib/types'

/** Higher-order component that guards a page behind a signed-in role. */
export function withAuth<P extends object>(Component: React.ComponentType<P>, role: User['role'] = 'customer') {
  function Guarded(props: P) {
    const { user, loading } = useAuth()
    const router = useRouter()
    const pathname = usePathname()
    const allowed = user?.role === role

    useEffect(() => {
      if (!loading && !allowed) {
        const loginPath = role === 'admin' ? '/admin/login' : '/login'
        router.replace(`${loginPath}?next=${encodeURIComponent(pathname)}`)
      }
    }, [loading, allowed, router, pathname])

    if (loading || !allowed) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
          {loading ? 'Checking session…' : 'Redirecting to sign in…'}
        </div>
      )
    }
    return <Component {...props} />
  }
  Guarded.displayName = `withAuth(${Component.displayName ?? Component.name ?? 'Component'})`
  return Guarded
}
