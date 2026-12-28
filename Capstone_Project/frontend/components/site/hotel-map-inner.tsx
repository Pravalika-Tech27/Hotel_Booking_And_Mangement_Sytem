'use client'

import Link from 'next/link'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { inr } from '@/lib/format'
import type { Hotel } from '@/lib/types'

const priceIcon = (label: string) =>
  L.divIcon({
    className: '',
    html: `<span style="display:inline-block;transform:translate(-50%,-100%);white-space:nowrap;background:var(--primary);color:var(--primary-foreground);padding:4px 10px;border-radius:999px;font:600 12px/1.4 var(--font-inter),sans-serif;box-shadow:0 4px 12px rgb(0 0 0 / .25)">${label}</span>`,
  })

export default function HotelMapInner({ hotels, zoom }: { hotels: Hotel[]; zoom?: number }) {
  const center: [number, number] =
    hotels.length === 1
      ? hotels[0].coords
      : [
          hotels.reduce((s, h) => s + h.coords[0], 0) / Math.max(hotels.length, 1) || 20.6,
          hotels.reduce((s, h) => s + h.coords[1], 0) / Math.max(hotels.length, 1) || 78.9,
        ]
  return (
    <MapContainer center={center} zoom={zoom ?? (hotels.length === 1 ? 14 : 5)} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {hotels.map((h) => (
        <Marker key={h.id} position={h.coords} icon={priceIcon(inr(h.price))}>
          <Popup>
            <Link href={`/hotels/${h.id}`} className="font-semibold">{h.name}</Link>
            <br />
            {h.city} · {h.rating.toFixed(1)} rating
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
