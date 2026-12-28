'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { hotels } from '@/lib/data'
import { inr } from '@/lib/format'

interface Msg {
  from: 'bot' | 'user'
  text: string
  hotelIds?: string[]
}

const suggestions = ['Beach stays under ₹10,000', 'Romantic heritage hotel', 'Family trip to the mountains', 'Cancellation policy']

function reply(input: string): Msg {
  const q = input.toLowerCase()
  if (q.includes('cancel'))
    return { from: 'bot', text: 'Hotels tagged “Free cancellation” can be cancelled up to 48 hours before check-in at no charge. You can cancel from My Bookings in your dashboard.' }
  if (q.includes('pay') || q.includes('upi'))
    return { from: 'bot', text: 'We accept cards, UPI, net banking, and pay-at-hotel for selected properties.' }
  const budget = q.match(/(\d[\d,]*)/)?.[1]?.replace(/,/g, '')
  let matches = hotels.filter((h) => h.tags.some((t) => q.includes(t)) || q.includes(h.city.toLowerCase()) || q.includes(h.category.toLowerCase()))
  if (budget) matches = (matches.length ? matches : hotels).filter((h) => h.price <= Number(budget))
  if (matches.length === 0) matches = [...hotels].sort((a, b) => b.rating - a.rating).slice(0, 2)
  return {
    from: 'bot',
    text: `Here ${matches.length === 1 ? 'is a stay' : 'are a few stays'} I'd recommend:`,
    hotelIds: matches.slice(0, 3).map((h) => h.id),
  }
}

export function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([
    { from: 'bot', text: 'Hi! I’m MadhuPadma, your stay assistant. Tell me where, when or what vibe — I’ll find a match.' },
  ])
  const listRef = useRef<HTMLDivElement>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setMessages((m) => [...m, { from: 'user', text }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMessages((m) => [...m, reply(text)])
      setTyping(false)
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    }, 700)
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="Booking assistant"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            className="mb-3 flex h-[30rem] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <header className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4" />
                <div>
                  <p className="text-sm font-semibold">MadhuPadma Assistant</p>
                  <p className="text-xs opacity-80">Typically replies instantly</p>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1 hover:bg-primary-foreground/15">
                <X className="size-4" />
              </button>
            </header>
            <div ref={listRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={m.from === 'user' ? 'self-end max-w-[80%]' : 'self-start max-w-[90%]'}>
                  <p className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.from === 'user' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted'}`}>
                    {m.text}
                  </p>
                  {m.hotelIds && (
                    <ul className="mt-2 flex flex-col gap-2">
                      {m.hotelIds.map((id) => {
                        const h = hotels.find((x) => x.id === id)!
                        return (
                          <li key={id}>
                            <Link href={`/hotels/${id}`} className="flex items-center gap-3 rounded-xl border border-border p-2 hover:bg-muted">
                              <img src={h.image} alt="" className="size-12 rounded-lg object-cover" />
                              <span className="flex flex-col">
                                <span className="text-sm font-medium">{h.name}</span>
                                <span className="text-xs text-muted-foreground">{h.city} · from {inr(h.price)}/night</span>
                              </span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              ))}
              {typing && <p className="self-start rounded-2xl bg-muted px-3.5 py-2 text-sm text-muted-foreground">Typing…</p>}
            </div>
            {messages.length < 3 && (
              <div className="flex flex-wrap gap-1.5 px-4 pb-2">
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-border px-2.5 py-1 text-xs hover:bg-muted">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex gap-2 border-t border-border p-3"
            >
              <label htmlFor="chat-input" className="sr-only">Message</label>
              <input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.keyCode === 229) e.stopPropagation()
                }}
                placeholder="Ask about stays, prices, policies…"
                className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button type="submit" aria-label="Send message" className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Send className="size-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close assistant' : 'Open booking assistant'}
        className="ml-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition hover:scale-105"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  )
}
