import { Suspense } from 'react'
import { HotelListing } from '@/components/hotels/hotel-listing'

export const metadata = { title: 'Search hotels' }

export default function HotelsPage() {
  return (
    <Suspense>
      <HotelListing />
    </Suspense>
  )
}
