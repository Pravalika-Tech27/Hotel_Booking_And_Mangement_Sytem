'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/auth-context'
import type { User } from '@/lib/types'
import { Field, Input } from '../kit'
import { Logo } from '../site/logo'

function Shell({ title, subtitle, image, children }: { title: string; subtitle: string; image: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
        <p className="absolute bottom-10 left-10 max-w-sm font-serif text-3xl font-semibold leading-snug text-primary-foreground dark:text-foreground">
          {'“The best journeys begin with a room you can’t wait to return to.”'}
        </p>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="flex w-full max-w-md flex-col gap-6">
          <Logo />
          <div>
            <h1 className="text-3xl font-semibold">{title}</h1>
            <p className="mt-1 text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} className="pr-11" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

const emailRule = { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } }

export function LoginForm({ role = 'customer' }: { role?: User['role'] }) {
  const router = useRouter()
  const params = useSearchParams()
  const { login } = useAuth()
  const isAdmin = role === 'admin'
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data: { email: string; password: string }) => {
    const res = await login(data.email, data.password, role)
    if (!res.ok) {
      setError('root', { message: res.error })
      return
    }
    toast.success(`Welcome back, ${res.user.name.split(' ')[0]}`)
    const next = params.get('next')
    router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : isAdmin ? '/admin' : '/dashboard')
  }

  return (
    <Shell
      title={isAdmin ? 'Admin console' : 'Welcome back'}
      subtitle={isAdmin ? 'Sign in to manage properties and bookings.' : 'Sign in to manage your trips and saved stays.'}
      image={isAdmin ? '/images/hotel-lobby.png' : '/images/hero-2.png'}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="Email" htmlFor="l-email" error={errors.email?.message}>
          <Input id="l-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email', emailRule)} />
        </Field>
        <Field label="Password" htmlFor="l-pw" error={errors.password?.message}>
          <PasswordInput id="l-pw" autoComplete="current-password" aria-invalid={!!errors.password} {...register('password', { required: 'Password is required' })} />
        </Field>
        {errors.root && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{errors.root.message}</p>}
        <button type="submit" disabled={isSubmitting} className="h-12 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90">Sign in</button>
      </form>
      <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Demo credentials</p>
        {isAdmin ? <p className="font-mono">admin@madhupadma.in / admin123</p> : <p className="font-mono">ananya@example.com / guest123</p>}
      </div>
      {!isAdmin && (
        <p className="text-sm text-muted-foreground">
          New to MadhuPadma? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      )}
    </Shell>
  )
}

interface RegisterValues { name: string; email: string; phone: string; password: string; confirm: string }

export function RegisterForm() {
  const router = useRouter()
  const { register: signUp } = useAuth()
  const { register, handleSubmit, watch, setError, formState: { errors } } = useForm<RegisterValues>()

  const onSubmit = async ({ confirm: _c, ...data }: RegisterValues) => {
    const res = await signUp(data)
    if (!res.ok) {
      setError('root', { message: res.error })
      return
    }
    toast.success('Account created!')
    router.push('/dashboard')
  }

  return (
    <Shell title="Create your account" subtitle="Unlock member rates, saved stays and faster checkout." image="/images/hero-3.png">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field label="Full name" htmlFor="r-name" error={errors.name?.message}>
          <Input id="r-name" autoComplete="name" aria-invalid={!!errors.name} {...register('name', { required: 'Name is required', minLength: { value: 3, message: 'At least 3 characters' } })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="r-email" error={errors.email?.message}>
            <Input id="r-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email', emailRule)} />
          </Field>
          <Field label="Mobile" htmlFor="r-phone" error={errors.phone?.message}>
            <Input id="r-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register('phone', { required: 'Mobile is required', pattern: { value: /^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/, message: 'Invalid mobile number' } })} />
          </Field>
        </div>
        <Field label="Password" htmlFor="r-pw" error={errors.password?.message} hint="8+ characters with a number">
          <PasswordInput id="r-pw" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password', { required: 'Password is required', pattern: { value: /^(?=.*\d).{8,}$/, message: 'Use 8+ characters including a number' } })} />
        </Field>
        <Field label="Confirm password" htmlFor="r-confirm" error={errors.confirm?.message}>
          <PasswordInput id="r-confirm" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
        </Field>
        {errors.root && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{errors.root.message}</p>}
        <button type="submit" className="h-12 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90">Create account</button>
      </form>
      <p className="text-sm text-muted-foreground">
        Already a member? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </Shell>
  )
}
