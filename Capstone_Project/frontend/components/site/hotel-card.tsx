'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { Heart, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUserData } from '@/context/user-data-context'
import { inr } from '@/lib/format'
import type { Hotel } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Badge, Stars } from '../kit'

export function WishlistButton({ hotel, className }: { hotel: Hotel; className?: string }) {
  const { wishlist, toggleWishlist } = useUserData()
  const saved = wishlist.includes(hotel.id)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${hotel.name} from wishlist` : `Save ${hotel.name} to wishlist`}
      onClick={(e) => {
        e.preventDefault()
        const added = toggleWishlist(hotel.id)
        toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist')
      }}
      className={cn(
        'flex size-9 items-center justify-center rounded-full bg-card/90 shadow-sm backdrop-blur transition hover:scale-105',
        className,
      )}
    >
      <Heart className={cn('size-4', saved ? 'fill-destructive text-destructive' : 'text-foreground')} />
    </button>
  )
}

export function HotelCard({ hotel, index = 0, layout = 'grid' }: { hotel: Hotel; index?: number; layout?: 'grid' | 'list' }) {
  const list = layout === 'list'
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: (index % 6) * 0.06, duration: 0.4 }}
      className={cn(
        'group overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition hover:shadow-lg',
        list && 'sm:flex',
      )}
    >
      <Link href={`/hotels/${hotel.id}`} className={cn('relative block overflow-hidden', list ? 'sm:w-72 sm:shrink-0' : '')}>
        <img
          src={hotel.image}
          alt={`${hotel.name} in ${hotel.city}`}
          className={cn('w-full object-cover transition duration-500 group-hover:scale-105', list ? 'aspect-[4/3] sm:h-full' : 'aspect-[4/3]')}
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {hotel.freeCancellation && <Badge tone="success" className="bg-card/95">Free cancellation</Badge>}
        </div>
      </Link>
      <WishlistButton hotel={hotel} className="absolute hidden" />
      <div className="relative flex flex-1 flex-col gap-3 p-5">
        <WishlistButton hotel={hotel} className={cn('absolute right-4', list ? 'top-4' : '-top-12')} />
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Stars value={hotel.stars} size={12} />
            <span>{hotel.category}</span>
          </div>
          <Link href={`/hotels/${hotel.id}`}>
            <h3 className="text-xl font-semibold leading-snug hover:text-primary">{hotel.name}</h3>
          </Link>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5" /> {hotel.city}, {hotel.country}
          </p>
        </div>
        {list && <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{hotel.description}</p>}
        <div className="flex flex-wrap gap-1.5">
          {hotel.breakfastIncluded && <Badge tone="accent">Breakfast included</Badge>}
          {hotel.amenities.includes('pool') && <Badge>Pool</Badge>}
          {hotel.amenities.includes('spa') && <Badge>Spa</Badge>}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-primary px-1.5 py-0.5 text-sm font-semibold text-primary-foreground">{hotel.rating.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">{hotel.reviewCount.toLocaleString('en-IN')} reviews</span>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">{inr(hotel.price)}</p>
            <p className="text-xs text-muted-foreground">per night + taxes</p>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
