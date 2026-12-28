'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, CreditCard, Hotel, Loader2, Lock, Smartphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { useBooking } from '@/context/booking-context'
import { useUserData } from '@/context/user-data-context'
import { cn } from '@/lib/utils'
import { Card, Field, Input, Select, Stepper } from '../kit'
import { BookingSummary } from './booking-summary'

const methods = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'netbanking', label: 'Net banking', icon: Building2 },
  { id: 'hotel', label: 'Pay at hotel', icon: Hotel },
] as const
type Method = (typeof methods)[number]['id']

export function PaymentForm() {
  const router = useRouter()
  const { guest, selection, applyCoupon, coupon, confirmBooking } = useBooking()
  const { pushNotification } = useUserData()
  const [method, setMethod] = useState<Method>('card')
  const [code, setCode] = useState('')
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
  const [upi, setUpi] = useState('')
  const [bank, setBank] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!processing && (!guest || selection.length === 0)) router.replace('/booking')
  }, [guest, selection.length, router, processing])

  const validate = () => {
    const e: Record<string, string> = {}
    if (method === 'card') {
      if (!/^\d{16}$/.test(card.number.replace(/\s/g, ''))) e.number = 'Enter a 16-digit card number'
      if (card.name.trim().length < 3) e.name = 'Name on card is required'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) e.expiry = 'Use MM/YY'
      if (!/^\d{3}$/.test(card.cvv)) e.cvv = '3 digits'
    }
    if (method === 'upi' && !/^[\w.-]{2,}@[a-z]{2,}$/i.test(upi)) e.upi = 'Enter a valid UPI ID, e.g. name@okaxis'
    if (method === 'netbanking' && !bank) e.bank = 'Choose your bank'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const pay = async () => {
    if (!validate()) return
    setProcessing(true)
    const { booking, error } = await confirmBooking(method)
    if (!booking) {
      setProcessing(false)
      toast.error(error || 'Please sign in and try again.')
      return
    }
    pushNotification(`Booking ${booking.id} at ${booking.hotelName} is ${booking.status.toLowerCase()}.`)
    toast.success(booking.status === 'Confirmed' ? 'Booking confirmed!' : 'Booking created (Pending payment).')
    router.push('/confirmation')
  }

  const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <Stepper step={2} />
      <h1 className="mb-8 mt-6 text-3xl font-semibold md:text-4xl">Secure payment</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          <Card className="p-6 md:p-8">
            <div role="tablist" aria-label="Payment method" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {methods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={method === m.id}
                  onClick={() => { setMethod(m.id); setErrors({}) }}
                  className={cn('flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-medium transition', method === m.id ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/50')}
                >
                  <m.icon className="size-5" /> {m.label}
                </button>
              ))}
            </div>

            <div role="tabpanel">
              {method === 'card' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Card number" htmlFor="c-num" error={errors.number} className="sm:col-span-2">
                    <Input id="c-num" inputMode="numeric" autoComplete="cc-number" placeholder="4111 1111 1111 1111" value={card.number} onChange={(e) => setCard({ ...card, number: formatCard(e.target.value) })} />
                  </Field>
                  <Field label="Name on card" htmlFor="c-name" error={errors.name} className="sm:col-span-2">
                    <Input id="c-name" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                  </Field>
                  <Field label="Expiry" htmlFor="c-exp" error={errors.expiry}>
                    <Input id="c-exp" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} value={card.expiry} onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, '').slice(0, 4)
                      setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d })
                    }} />
                  </Field>
                  <Field label="CVV" htmlFor="c-cvv" error={errors.cvv}>
                    <Input id="c-cvv" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={3} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                  </Field>
                </div>
              )}
              {method === 'upi' && (
                <Field label="UPI ID" htmlFor="upi" error={errors.upi} hint="You'll get a collect request on your UPI app">
                  <Input id="upi" placeholder="yourname@okaxis" value={upi} onChange={(e) => setUpi(e.target.value)} />
                </Field>
              )}
              {method === 'netbanking' && (
                <Field label="Select bank" htmlFor="bank" error={errors.bank}>
                  <Select id="bank" value={bank} onChange={(e) => setBank(e.target.value)}>
                    <option value="">Choose…</option>
                    {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'].map((b) => <option key={b}>{b}</option>)}
                  </Select>
                </Field>
              )}
              {method === 'hotel' && (
                <p className="rounded-xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
                  Your room will be held and marked <span className="font-semibold text-foreground">Pending</span>. Pay the full amount at the front desk on arrival.
                </p>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const r = applyCoupon(code)
                if (r.ok) toast.success(r.message)
                else toast.error(r.message)
              }}
              className="flex flex-col gap-2"
            >
              <label htmlFor="coupon" className="text-sm font-medium">Have a coupon?</label>
              <div className="flex gap-2">
                <Input id="coupon" placeholder="e.g. WINTER15" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="font-mono uppercase" />
                <button type="submit" className="h-11 shrink-0 rounded-lg border border-primary px-5 text-sm font-semibold text-primary hover:bg-primary/5">Apply</button>
              </div>
              {coupon && <p className="text-sm text-success">{coupon.name} applied</p>}
            </form>
          </Card>
        </div>

        <BookingSummary>
          <button type="button" onClick={pay} disabled={processing} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70">
            {processing ? <><Loader2 className="size-4 animate-spin" /> Processing…</> : <><Lock className="size-4" /> {method === 'hotel' ? 'Reserve now' : 'Pay & confirm'}</>}
          </button>
          <p className="text-center text-xs text-muted-foreground">Demo checkout — no real payment is taken.</p>
        </BookingSummary>
      </div>
    </div>
  )
}
