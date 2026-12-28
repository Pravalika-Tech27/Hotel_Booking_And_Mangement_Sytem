'use client'

import { motion } from 'motion/react'
import { Autoplay, EffectFade } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import { SearchBar } from '../site/search-bar'

const slides = [
  { src: '/images/hero-1.png', alt: 'Infinity pool overlooking the sea at dusk' },
  { src: '/images/hero-2.png', alt: 'Candle-lit courtyard of a heritage palace hotel' },
  { src: '/images/hero-3.png', alt: 'Misty mountain lodge surrounded by pine forest' },
]

export function Hero() {
  return (
    <section className="relative">
      <div className="relative h-[34rem] overflow-hidden md:h-[40rem]">
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          loop
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          className="h-full"
        >
          {slides.map((s) => (
            <SwiperSlide key={s.src}>
              <img src={s.src} alt={s.alt} className="h-full w-full object-cover" />
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-foreground/80 via-foreground/30 to-foreground/10 dark:from-background/90" />
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end">
          <div className="mx-auto w-full max-w-7xl px-4 pb-32 md:px-6 md:pb-36">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent"
            >
              Handpicked stays across India
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="max-w-3xl text-balance text-4xl font-semibold leading-tight text-primary-foreground md:text-6xl dark:text-foreground"
            >
              Wake up somewhere worth remembering.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-4 max-w-xl text-pretty leading-relaxed text-primary-foreground/85 dark:text-foreground/80"
            >
              From backwater cottages to palace courtyards — compare rooms, lock in member rates and manage every trip in one place.
            </motion.p>
          </div>
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="relative z-20 mx-auto -mt-20 max-w-6xl px-4 md:px-6"
      >
        <SearchBar />
      </motion.div>
    </section>
  )
}
