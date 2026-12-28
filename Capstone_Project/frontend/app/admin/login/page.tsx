import { Suspense } from 'react'
import { LoginForm } from '@/components/auth/auth-forms'

export const metadata = { title: 'Admin sign in' }

export default function Page() {
  return (
    <Suspense>
      <LoginForm role="admin" />
    </Suspense>
  )
}
