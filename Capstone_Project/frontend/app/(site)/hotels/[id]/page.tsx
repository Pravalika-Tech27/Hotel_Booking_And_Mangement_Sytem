import { notFound } from 'next/navigation'
import { HotelDetails } from '@/components/hotels/hotel-details'
import { getHotel, hotels } from '@/lib/data'

export function generateStaticParams() {
  return hotels.map((h) => ({ id: h.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const hotel = getHotel((await params).id)
  return { title: hotel ? `${hotel.name}, ${hotel.city}` : 'Hotel not found', description: hotel?.description }
}

export default async function HotelPage({ params }: { params: Promise<{ id: string }> }) {
  const hotel = getHotel((await params).id)
  if (!hotel) notFound()
  return <HotelDetails hotel={hotel} />
}
