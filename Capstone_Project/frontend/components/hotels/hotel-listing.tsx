'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal } from 'lucide-react'
import { useBooking } from '@/context/booking-context'
import { hotels as seedHotels } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Modal, Select, Skeleton } from '../kit'
import { HotelCard } from '../site/hotel-card'
import { HotelMap } from '../site/hotel-map'
import { SearchBar } from '../site/search-bar'
import { defaultFilters, Filters, type FilterState } from './filters'

const PAGE_SIZE = 4
type View = 'grid' | 'list' | 'map'
type Sort = 'recommended' | 'price-asc' | 'price-desc' | 'rating'

export function HotelListing() {
  const params = useSearchParams()
  const { search, setSearch, hotels: liveHotels } = useBooking()
  const hotels = liveHotels.length > 0 ? liveHotels : seedHotels
  const destination = params.get('destination') ?? search.destination
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [sort, setSort] = useState<Sort>('recommended')
  const [view, setView] = useState<View>('grid')
  const [page, setPage] = useState(1)
  const [mobileFilters, setMobileFilters] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (destination !== search.destination) setSearch({ destination })
  }, [destination, search.destination, setSearch])

  useEffect(() => {
    setLoading(true)
    setPage(1)
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [destination, filters, sort])

  const results = useMemo(() => {
    const q = destination.trim().toLowerCase()
    const list = hotels.filter((h) => {
      if (q && ![h.city, h.name, h.address, ...h.tags].some((s) => s.toLowerCase().includes(q))) return false
      if (h.price > filters.maxPrice) return false
      if (filters.stars.length && !filters.stars.includes(h.stars)) return false
      if (h.rating < filters.minRating) return false
      if (!filters.amenities.every((a) => h.amenities.includes(a))) return false
      if (filters.freeCancellation && !h.freeCancellation) return false
      if (filters.breakfast && !h.breakfastIncluded) return false
      return true
    })
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    return list
  }, [hotels, destination, filters, sort])

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const visible = view === 'map' ? results : results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const views: { id: View; label: string; icon: typeof List }[] = [
    { id: 'grid', label: 'Grid view', icon: LayoutGrid },
    { id: 'list', label: 'List view', icon: List },
    { id: 'map', label: 'Map view', icon: MapIcon },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <SearchBar className="shadow-sm" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">
            <Filters value={filters} onChange={setFilters} onReset={() => setFilters(defaultFilters)} />
          </div>
        </aside>

        <section aria-live="polite">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold md:text-3xl">{destination ? `Stays in ${destination}` : 'All stays'}</h1>
              <p className="text-sm text-muted-foreground">{results.length} propert{results.length === 1 ? 'y' : 'ies'} found</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setMobileFilters(true)} className="flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium lg:hidden">
                <SlidersHorizontal className="size-4" /> Filters
              </button>
              <label htmlFor="sort" className="sr-only">Sort by</label>
              <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 w-44">
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
              </Select>
              <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Result view">
                {views.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-label={v.label}
                    aria-pressed={view === v.id}
                    onClick={() => setView(v.id)}
                    className={cn('flex size-9 items-center justify-center rounded-md transition', view === v.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}
                  >
                    <v.icon className="size-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className={cn('grid gap-6', view === 'grid' && 'sm:grid-cols-2')}>
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className={view === 'list' ? 'h-56' : 'h-96'} />)}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center">
              <p className="font-serif text-xl font-semibold">No stays match those filters</p>
              <p className="max-w-sm text-sm text-muted-foreground">Try widening your price range or removing an amenity.</p>
              <button type="button" onClick={() => setFilters(defaultFilters)} className="mt-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Reset filters</button>
            </div>
          ) : view === 'map' ? (
            <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
              <div className="h-[32rem] overflow-hidden rounded-2xl border border-border">
                <HotelMap hotels={results} />
              </div>
              <div className="flex max-h-[32rem] flex-col gap-4 overflow-y-auto">
                {results.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} />)}
              </div>
            </div>
          ) : (
            <div className={cn('grid gap-6', view === 'grid' && 'sm:grid-cols-2')}>
              {visible.map((h, i) => <HotelCard key={h.id} hotel={h} index={i} layout={view} />)}
            </div>
          )}

          {!loading && view !== 'map' && pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="h-10 rounded-lg border border-border px-4 text-sm font-medium disabled:opacity-40">Previous</button>
              {Array.from({ length: pages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-current={page === i + 1 ? 'page' : undefined}
                  onClick={() => setPage(i + 1)}
                  className={cn('size-10 rounded-lg text-sm font-medium', page === i + 1 ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted')}
                >
                  {i + 1}
                </button>
              ))}
              <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} className="h-10 rounded-lg border border-border px-4 text-sm font-medium disabled:opacity-40">Next</button>
            </nav>
          )}
        </section>
      </div>

      <Modal open={mobileFilters} onClose={() => setMobileFilters(false)} title="Filter stays">
        <Filters value={filters} onChange={setFilters} onReset={() => setFilters(defaultFilters)} />
        <button type="button" onClick={() => setMobileFilters(false)} className="mt-6 h-11 w-full rounded-xl bg-primary font-semibold text-primary-foreground">
          Show {results.length} results
        </button>
      </Modal>
    </div>
  )
}
