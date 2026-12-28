'use client'

import { amenityLabels } from '@/lib/data'
import type { Amenity } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface FilterState {
  maxPrice: number
  stars: number[]
  minRating: number
  amenities: Amenity[]
  freeCancellation: boolean
  breakfast: boolean
}

export const defaultFilters: FilterState = {
  maxPrice: 30000,
  stars: [],
  minRating: 0,
  amenities: [],
  freeCancellation: false,
  breakfast: false,
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3 border-b border-border pb-5">
      <legend className="mb-3 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

const check = 'size-4 rounded accent-[var(--primary)]'

export function Filters({ value, onChange, onReset }: { value: FilterState; onChange: (v: FilterState) => void; onReset: () => void }) {
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-base font-semibold">Filters</h2>
        <button type="button" onClick={onReset} className="text-sm font-medium text-primary hover:underline">Reset all</button>
      </div>

      <Group title="Price per night">
        <label htmlFor="f-price" className="sr-only">Maximum price</label>
        <input
          id="f-price"
          type="range"
          min={2000}
          max={30000}
          step={500}
          value={value.maxPrice}
          onChange={(e) => onChange({ ...value, maxPrice: +e.target.value })}
          className="w-full accent-[var(--primary)]"
        />
        <p className="text-sm text-muted-foreground">Up to <span className="font-semibold text-foreground">₹{value.maxPrice.toLocaleString('en-IN')}</span></p>
      </Group>

      <Group title="Star rating">
        <div className="flex flex-wrap gap-2">
          {[3, 4, 5].map((s) => {
            const on = value.stars.includes(s)
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ ...value, stars: toggle(value.stars, s) })}
                className={cn('rounded-full border px-3.5 py-1.5 text-sm font-medium transition', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}
              >
                {s} ★
              </button>
            )
          })}
        </div>
      </Group>

      <Group title="Guest rating">
        {[0, 4, 4.5].map((r) => (
          <label key={r} className="flex items-center gap-2.5 text-sm">
            <input type="radio" name="rating" className={check} checked={value.minRating === r} onChange={() => onChange({ ...value, minRating: r })} />
            {r === 0 ? 'Any' : `${r}+ Excellent`}
          </label>
        ))}
      </Group>

      <Group title="Amenities">
        {(Object.keys(amenityLabels) as Amenity[]).map((a) => (
          <label key={a} className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" className={check} checked={value.amenities.includes(a)} onChange={() => onChange({ ...value, amenities: toggle(value.amenities, a) })} />
            {amenityLabels[a]}
          </label>
        ))}
      </Group>

      <Group title="Policies">
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" className={check} checked={value.freeCancellation} onChange={(e) => onChange({ ...value, freeCancellation: e.target.checked })} />
          Free cancellation
        </label>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" className={check} checked={value.breakfast} onChange={(e) => onChange({ ...value, breakfast: e.target.checked })} />
          Breakfast included
        </label>
      </Group>
    </div>
  )
}
