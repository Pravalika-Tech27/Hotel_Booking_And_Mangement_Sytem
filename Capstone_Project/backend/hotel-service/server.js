import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import { createLocalDb, INTERNAL_KEY } from '../shared/store.js'

const app = express()
app.use(express.json())

const PORT = Number(process.env.HOTEL_PORT || 8082)
const TAX_RATE = 0.12

function makeRooms(hotelId, base) {
  return [
    {
      id: `${hotelId}-std`,
      name: 'Garden Twin',
      type: 'Standard',
      description: 'A bright, calm room with two single beds, a work desk and a rain shower.',
      price: base,
      capacity: 2,
      bedType: '2 Single beds',
      available: 6,
      image: '/images/room-standard.png',
      amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Rain shower'],
    },
    {
      id: `${hotelId}-dlx`,
      name: 'Deluxe King',
      type: 'Deluxe',
      description: 'Spacious king room with a view, plush linens, a reading nook and a minibar.',
      price: Math.round(base * 1.45),
      capacity: 3,
      bedType: '1 King bed',
      available: 4,
      image: '/images/room-deluxe.png',
      amenities: ['Wi-Fi', 'AC', 'Minibar', 'View', 'Bathtub'],
    },
    {
      id: `${hotelId}-ste`,
      name: 'Signature Suite',
      type: 'Suite',
      description: 'Separate living room, butler service, lounge access and a deep soaking tub.',
      price: Math.round(base * 2.3),
      capacity: 4,
      bedType: '1 King bed + sofa bed',
      available: 2,
      image: '/images/room-suite.png',
      amenities: ['Wi-Fi', 'AC', 'Butler', 'Lounge access', 'Bathtub'],
    },
  ]
}

const gallery = (main) => [
  main,
  '/images/hotel-lobby.png',
  '/images/room-deluxe.png',
  '/images/hotel-restaurant.png',
  '/images/room-suite.png',
]

const SEED_HOTELS = [
  {
    id: 'azure-cove-goa',
    name: 'Azure Cove Resort',
    city: 'Goa',
    country: 'India',
    address: 'Candolim Beach Road, North Goa 403515',
    description: 'A barefoot-luxury beach resort with whitewashed villas, a lagoon pool and sunsets over the Arabian Sea.',
    stars: 5,
    rating: 4.8,
    reviewCount: 1284,
    price: 8900,
    image: '/images/hotel-goa.png',
    gallery: gallery('/images/hotel-goa.png'),
    amenities: ['wifi', 'pool', 'restaurant', 'parking', 'ac', 'spa', 'bar'],
    freeCancellation: true,
    breakfastIncluded: true,
    category: 'Resort',
    coords: [15.5183, 73.7625],
    rooms: makeRooms('azure-cove-goa', 8900),
    tags: ['beach', 'romantic', 'family', 'pool'],
  },
  {
    id: 'marine-crest-mumbai',
    name: 'Marine Crest Towers',
    city: 'Mumbai',
    country: 'India',
    address: 'Marine Drive, Churchgate, Mumbai 400020',
    description: 'Glass-and-steel high-rise on the Queen’s Necklace with sky bar and executive lounge.',
    stars: 5,
    rating: 4.6,
    reviewCount: 2109,
    price: 12400,
    image: '/images/hotel-mumbai.png',
    gallery: gallery('/images/hotel-mumbai.png'),
    amenities: ['wifi', 'pool', 'restaurant', 'parking', 'ac', 'gym', 'bar'],
    freeCancellation: false,
    breakfastIncluded: true,
    category: 'Business',
    coords: [18.9432, 72.8235],
    rooms: makeRooms('marine-crest-mumbai', 12400),
    tags: ['business', 'city', 'nightlife', 'sea view'],
  },
  {
    id: 'backwater-haven-kerala',
    name: 'Backwater Haven',
    city: 'Alleppey',
    country: 'India',
    address: 'Punnamada Lake, Alappuzha, Kerala 688006',
    description: 'Teak cottages on stilts over the Vembanad backwaters with Ayurvedic spa and canoe rides.',
    stars: 4,
    rating: 4.7,
    reviewCount: 864,
    price: 6200,
    image: '/images/hotel-kerala.png',
    gallery: gallery('/images/hotel-kerala.png'),
    amenities: ['wifi', 'pool', 'restaurant', 'ac', 'spa'],
    freeCancellation: true,
    breakfastIncluded: true,
    category: 'Boutique',
    coords: [9.5, 76.34],
    rooms: makeRooms('backwater-haven-kerala', 6200),
    tags: ['nature', 'wellness', 'romantic', 'quiet', 'kerala'],
  },
  {
    id: 'rosewater-haveli-jaipur',
    name: 'Rosewater Haveli',
    city: 'Jaipur',
    country: 'India',
    address: 'Amer Road, Pink City, Jaipur 302002',
    description: 'A restored 19th-century sandstone haveli with frescoes, courtyard pool and rooftop dining.',
    stars: 5,
    rating: 4.9,
    reviewCount: 731,
    price: 10500,
    image: '/images/hotel-jaipur.png',
    gallery: gallery('/images/hotel-jaipur.png'),
    amenities: ['wifi', 'pool', 'restaurant', 'parking', 'ac', 'spa'],
    freeCancellation: true,
    breakfastIncluded: false,
    category: 'Heritage',
    coords: [26.9855, 75.8513],
    rooms: makeRooms('rosewater-haveli-jaipur', 10500),
    tags: ['heritage', 'culture', 'romantic'],
  },
  {
    id: 'pinecrest-lodge-manali',
    name: 'Pinecrest Lodge',
    city: 'Manali',
    country: 'India',
    address: 'Old Manali Road, Kullu, Himachal Pradesh 175131',
    description: 'Timber lodge among deodars with fireplaces, heated plunge pool and guided treks.',
    stars: 4,
    rating: 4.5,
    reviewCount: 512,
    price: 5400,
    image: '/images/hotel-manali.png',
    gallery: gallery('/images/hotel-manali.png'),
    amenities: ['wifi', 'restaurant', 'parking', 'spa'],
    freeCancellation: true,
    breakfastIncluded: true,
    category: 'Lodge',
    coords: [32.2432, 77.1892],
    rooms: makeRooms('pinecrest-lodge-manali', 5400),
    tags: ['mountains', 'adventure', 'family', 'snow'],
  },
  {
    id: 'garden-atrium-bangalore',
    name: 'The Garden Atrium',
    city: 'Bangalore',
    country: 'India',
    address: 'MG Road, Ashok Nagar, Bengaluru 560001',
    description: 'Green-roofed business hotel with a five-storey garden atrium and rooftop brewery.',
    stars: 3,
    rating: 4.3,
    reviewCount: 1530,
    price: 4200,
    image: '/images/hotel-bangalore.png',
    gallery: gallery('/images/hotel-bangalore.png'),
    amenities: ['wifi', 'restaurant', 'parking', 'ac', 'gym'],
    freeCancellation: false,
    breakfastIncluded: false,
    category: 'Business',
    coords: [12.9756, 77.6066],
    rooms: makeRooms('garden-atrium-bangalore', 4200),
    tags: ['business', 'city', 'budget', 'bengaluru'],
  },
]

const SEED_OFFERS = [
  { id: 'O-1', name: 'Winter Escape', code: 'WINTER15', discountType: 'Percentage', value: 15, minAmount: 10000, startDate: '2026-12-01', endDate: '2027-02-28', status: 'Active' },
  { id: 'O-2', name: 'First Stay', code: 'WELCOME1000', discountType: 'Flat', value: 1000, minAmount: 5000, startDate: '2026-01-01', endDate: '2027-12-31', status: 'Active' },
  { id: 'O-3', name: 'Monsoon Retreat', code: 'MONSOON20', discountType: 'Percentage', value: 20, minAmount: 15000, startDate: '2026-06-01', endDate: '2026-09-30', status: 'Inactive' },
]

const db = createLocalDb('hotel_db', { hotels: SEED_HOTELS, offers: SEED_OFFERS })

function requireInternal(req, res, next) {
  if (req.headers['x-internal-key'] !== INTERNAL_KEY()) {
    return res.status(403).json({ error: 'Invalid internal service key.' })
  }
  next()
}

function requireAdmin(req, res, next) {
  if (req.headers['x-user-role'] !== 'ROLE_ADMIN') {
    return res.status(403).json({ error: 'Admin role required.' })
  }
  next()
}

app.get('/health', (_req, res) => res.json({ service: 'hotel-service', db: 'hotel_db', status: 'ok' }))

// Public: GET /api/hotels?city=&checkIn=&guests=
app.get('/api/hotels', (req, res) => {
  const { city, guests, minPrice, maxPrice, category } = req.query
  let list = db.read().hotels

  if (city && String(city).trim()) {
    const q = String(city).trim().toLowerCase()
    list = list.filter((h) =>
      h.city.toLowerCase().includes(q) ||
      h.name.toLowerCase().includes(q) ||
      h.address.toLowerCase().includes(q) ||
      (h.tags || []).some((t) => t.toLowerCase().includes(q)),
    )
  }

  if (guests) {
    const g = Number(guests)
    if (Number.isFinite(g) && g > 0) {
      list = list.filter((h) => h.rooms.some((r) => r.capacity >= g && r.available > 0))
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const mp = Number(minPrice)
    if (Number.isFinite(mp)) list = list.filter((h) => h.price >= mp)
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const mp = Number(maxPrice)
    if (Number.isFinite(mp)) list = list.filter((h) => h.price <= mp)
  }
  if (category) list = list.filter((h) => h.category.toLowerCase() === String(category).toLowerCase())

  res.json(list)
})

app.get('/api/hotels/:id', (req, res) => {
  const hotel = db.read().hotels.find((h) => h.id === req.params.id)
  if (!hotel) return res.status(404).json({ error: 'Hotel not found.' })
  res.json(hotel)
})

app.get('/api/hotels/:id/rooms', (req, res) => {
  const hotel = db.read().hotels.find((h) => h.id === req.params.id)
  if (!hotel) return res.status(404).json({ error: 'Hotel not found.' })
  res.json(hotel.rooms)
})

app.get('/api/offers', (_req, res) => {
  res.json(db.read().offers)
})

// Admin hotel CRUD
app.post('/api/admin/hotels', requireAdmin, (req, res) => {
  const { name, city, address, description, price, stars, category, image, amenities, freeCancellation, breakfastIncluded } = req.body || {}
  if (!name || !city || !price) {
    return res.status(400).json({ error: 'name, city, and price are required.' })
  }
  const data = db.read()
  const slug = `${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomUUID().slice(0, 4)}`
  const basePrice = Number(price)
  const mainImg = image || '/images/hotel-bangalore.png'
  const hotel = {
    id: slug,
    name: String(name).trim(),
    city: String(city).trim(),
    country: 'India',
    address: address || `${city}, India`,
    description: description || 'Curated MADHUPADMA stay.',
    stars: Number(stars || 4),
    rating: 4.5,
    reviewCount: 0,
    price: basePrice,
    image: mainImg,
    gallery: gallery(mainImg),
    amenities: Array.isArray(amenities) ? amenities : ['wifi', 'ac', 'restaurant'],
    freeCancellation: Boolean(freeCancellation ?? true),
    breakfastIncluded: Boolean(breakfastIncluded ?? true),
    category: category || 'Boutique',
    coords: [20.5937, 78.9629],
    rooms: makeRooms(slug, basePrice),
    tags: [String(city).toLowerCase()],
  }
  data.hotels.push(hotel)
  db.write(data)
  res.status(201).json(hotel)
})

app.put('/api/admin/hotels/:id', requireAdmin, (req, res) => {
  const data = db.read()
  const idx = data.hotels.findIndex((h) => h.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Hotel not found.' })
  const current = data.hotels[idx]
  const body = req.body || {}
  const updated = { ...current }
  if (body.name !== undefined) updated.name = String(body.name).trim()
  if (body.city !== undefined) updated.city = String(body.city).trim()
  if (body.country !== undefined) updated.country = String(body.country).trim()
  if (body.address !== undefined) updated.address = String(body.address)
  if (body.description !== undefined) updated.description = String(body.description)
  if (body.category !== undefined) updated.category = String(body.category)
  if (body.image !== undefined) updated.image = String(body.image)
  if (body.freeCancellation !== undefined) updated.freeCancellation = Boolean(body.freeCancellation)
  if (body.breakfastIncluded !== undefined) updated.breakfastIncluded = Boolean(body.breakfastIncluded)
  if (Array.isArray(body.amenities)) updated.amenities = body.amenities.map(String)
  if (Array.isArray(body.tags)) updated.tags = body.tags.map(String)
  if (body.price !== undefined) {
    const p = Number(body.price)
    if (!Number.isFinite(p) || p <= 0) return res.status(400).json({ error: 'price must be a positive number.' })
    updated.price = p
  }
  if (body.stars !== undefined) {
    const s = Number(body.stars)
    if (!Number.isInteger(s) || s < 1 || s > 5) return res.status(400).json({ error: 'stars must be an integer between 1 and 5.' })
    updated.stars = s
  }
  data.hotels[idx] = updated
  db.write(data)
  res.json(data.hotels[idx])
})

app.delete('/api/admin/hotels/:id', requireAdmin, (req, res) => {
  const data = db.read()
  const next = data.hotels.filter((h) => h.id !== req.params.id)
  if (next.length === data.hotels.length) return res.status(404).json({ error: 'Hotel not found.' })
  data.hotels = next
  db.write(data)
  res.json({ deleted: req.params.id })
})

// Internal endpoint called synchronously by booking-service to verify availability, reserve rooms & calculate authoritative price
app.post('/api/hotels/internal/reserve', requireInternal, (req, res) => {
  const { hotelId, rooms: requestedRooms, nights, couponCode } = req.body || {}
  const data = db.read()
  const hotel = data.hotels.find((h) => h.id === hotelId)
  if (!hotel) return res.status(404).json({ error: 'Hotel not found.' })
  if (!Array.isArray(requestedRooms) || requestedRooms.length === 0) {
    return res.status(400).json({ error: 'At least one room selection is required.' })
  }
  const stayNights = Number(nights ?? 1)
  if (!Number.isInteger(stayNights) || stayNights < 1) {
    return res.status(400).json({ error: 'nights must be a positive integer.' })
  }

  let nightlySubtotal = 0
  const summaryParts = []
  let totalRoomCount = 0

  for (const item of requestedRooms) {
    const qty = Number(item.quantity ?? 1)
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ error: 'Room quantity must be a positive integer.' })
    }
    const room = hotel.rooms.find((r) => r.id === item.roomId)
    if (!room) return res.status(404).json({ error: `Room not found: ${item.roomId}` })
    if (room.available < qty) {
      return res.status(409).json({ error: `Only ${room.available} ${room.name} room(s) available.` })
    }
    nightlySubtotal += room.price * qty
    totalRoomCount += qty
    summaryParts.push(`${qty}× ${room.name}`)
  }

  // Reserve inventory atomically
  for (const item of requestedRooms) {
    const qty = Number(item.quantity ?? 1)
    const room = hotel.rooms.find((r) => r.id === item.roomId)
    room.available -= qty
  }

  const subtotal = nightlySubtotal * stayNights
  let discount = 0
  let appliedCoupon = null

  if (couponCode) {
    const today = new Date().toISOString().slice(0, 10)
    const offer = data.offers.find(
      (o) =>
        o.code.toLowerCase() === String(couponCode).trim().toLowerCase() &&
        o.status === 'Active' &&
        (!o.startDate || today >= o.startDate) &&
        (!o.endDate || today <= o.endDate),
    )
    if (offer && subtotal >= offer.minAmount) {
      discount = offer.discountType === 'Percentage'
        ? Math.round((subtotal * offer.value) / 100)
        : offer.value
      appliedCoupon = offer.code
    }
  }

  const tax = Math.round((subtotal - discount) * TAX_RATE)
  const total = subtotal - discount + tax

  db.write(data)
  res.json({
    hotelId: hotel.id,
    hotelName: hotel.name,
    roomName: summaryParts.join(', '),
    roomsCount: totalRoomCount,
    nights: stayNights,
    subtotal,
    discount,
    tax,
    total,
    appliedCoupon,
    taxRate: TAX_RATE,
  })
})

app.post('/api/hotels/internal/release', requireInternal, (req, res) => {
  const { hotelId, rooms: releasedRooms } = req.body || {}
  const data = db.read()
  const hotel = data.hotels.find((h) => h.id === hotelId)
  if (!hotel || !Array.isArray(releasedRooms)) return res.json({ ok: true })
  for (const item of releasedRooms) {
    const qty = Number(item.quantity ?? 1)
    if (!Number.isInteger(qty) || qty < 1) continue
    const room = hotel.rooms.find((r) => r.id === item.roomId)
    if (room) room.available += qty
  }
  db.write(data)
  res.json({ ok: true })
})

app.listen(PORT, () => console.log(`[hotel-service] listening on http://localhost:${PORT} (DB: hotel_db)`))
