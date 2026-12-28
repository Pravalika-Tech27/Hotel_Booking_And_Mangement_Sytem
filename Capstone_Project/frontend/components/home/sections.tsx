'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowRight, BadgePercent, Headphones, ShieldCheck, Sparkles } from 'lucide-react'
import { Autoplay, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import toast from 'react-hot-toast'
import { useBooking } from '@/context/booking-context'
import { useUserData } from '@/context/user-data-context'
import { destinations, getHotel, hotels } from '@/lib/data'
import { formatDate, inr } from '@/lib/format'
import { SectionHeading, Stars } from '../kit'
import { HotelCard } from '../site/hotel-card'

export function FeaturedHotels() {
  const featured = [...hotels].sort((a, b) => b.rating - a.rating).slice(0, 3)
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 md:px-6">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <SectionHeading eyebrow="Guest favourites" title="Top-rated stays this season" description="Rated 4.6 and above by thousands of verified guests." />
        <Link href="/hotels" className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          View all hotels <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}
      </div>
    </section>
  )
}

export function Destinations() {
  const { setSearch } = useBooking()
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 md:px-6">
      <SectionHeading eyebrow="Where to next" title="Popular destinations" className="mb-10" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {destinations.map((d, i) => (
          <motion.div key={d.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            <Link
              href={`/hotels?destination=${encodeURIComponent(d.name)}`}
              onClick={() => setSearch({ destination: d.name })}
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl"
            >
              <img src={d.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-primary-foreground dark:text-foreground">
                <p className="font-serif text-xl font-semibold">{d.name}</p>
                <p className="text-xs opacity-85">{d.tagline}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export function OffersBanner() {
  const { offers } = useBooking()
  const active = offers.filter((o) => o.status === 'Active')
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 md:px-6">
      <div className="grid overflow-hidden rounded-3xl bg-primary text-primary-foreground md:grid-cols-5">
        <div className="flex flex-col justify-center gap-4 p-8 md:col-span-3 md:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Limited-time offers</p>
          <h2 className="text-balance text-3xl font-semibold md:text-4xl">Save more on your winter getaway</h2>
          <div className="flex flex-wrap gap-3">
            {active.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(o.code)
                  toast.success(`Code ${o.code} copied`)
                }}
                className="flex flex-col items-start rounded-xl border border-dashed border-primary-foreground/40 px-4 py-3 text-left transition hover:bg-primary-foreground/10"
              >
                <span className="font-mono text-lg font-semibold tracking-wider text-accent">{o.code}</span>
                <span className="text-xs opacity-80">
                  {o.discountType === 'Percentage' ? `${o.value}% off` : `${inr(o.value)} off`} · min {inr(o.minAmount)} · till {formatDate(o.endDate)}
                </span>
              </button>
            ))}
          </div>
          <Link href="/offers" className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90">
            See all offers
          </Link>
        </div>
        <img src="/images/hotel-restaurant.png" alt="Candle-lit hotel restaurant" className="h-64 w-full object-cover md:col-span-2 md:h-full" />
      </div>
    </section>
  )
}

const reasons = [
  { icon: BadgePercent, title: 'Best-rate promise', body: 'Find it cheaper elsewhere within 24 hours and we refund the difference.' },
  { icon: ShieldCheck, title: 'Secure payments', body: 'Cards, UPI and net banking, protected end to end.' },
  { icon: Sparkles, title: 'Handpicked only', body: 'Every property is visited and reviewed by our travel team.' },
  { icon: Headphones, title: '24/7 support', body: 'Real humans on call before, during and after your stay.' },
]

export function WhyUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 md:px-6">
      <SectionHeading eyebrow="Why MadhuPadma" title="Booking that feels as good as the stay" className="mb-10" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r) => (
          <div key={r.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <r.icon className="size-5" />
            </span>
            <h3 className="font-sans text-base font-semibold">{r.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{r.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Testimonials() {
  const { reviews } = useUserData()
  return (
    <section className="pt-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHeading eyebrow="Guest stories" title="What travellers are saying" className="mb-10" />
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={24}
          slidesPerView={1}
          autoplay={{ delay: 4500 }}
          pagination={{ clickable: true }}
          breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          className="!pb-12"
        >
          {reviews.slice(0, 6).map((r) => (
            <SwiperSlide key={r.id} className="!h-auto">
              <figure className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6">
                <Stars value={r.rating} />
                <blockquote className="flex-1">
                  <p className="font-serif text-lg font-medium leading-snug">{`“${r.title}”`}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-border pt-4">
                  <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-primary">{r.author.charAt(0)}</span>
                  <span className="text-sm">
                    <span className="block font-medium">{r.author}</span>
                    <span className="text-muted-foreground">{getHotel(r.hotelId)?.name}</span>
                  </span>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}
