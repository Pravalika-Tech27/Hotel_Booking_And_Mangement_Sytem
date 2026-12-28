export type Amenity =
  | 'wifi'
  | 'pool'
  | 'restaurant'
  | 'parking'
  | 'ac'
  | 'spa'
  | 'gym'
  | 'bar'

export interface Room {
  id: string
  name: string
  type: 'Standard' | 'Deluxe' | 'Suite'
  description: string
  price: number
  capacity: number
  bedType: string
  available: number
  image: string
  amenities: string[]
}

export interface Review {
  id: string
  hotelId: string
  author: string
  rating: number
  title: string
  body: string
  date: string
}

export interface Hotel {
  id: string
  name: string
  city: string
  country: string
  address: string
  description: string
  stars: 3 | 4 | 5
  rating: number
  reviewCount: number
  price: number
  image: string
  gallery: string[]
  amenities: Amenity[]
  freeCancellation: boolean
  breakfastIncluded: boolean
  category: 'Resort' | 'Heritage' | 'Business' | 'Boutique' | 'Lodge'
  coords: [number, number]
  rooms: Room[]
  tags: string[]
}

export type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed'

export interface Booking {
  id: string
  hotelId: string
  hotelName: string
  roomName: string
  guestName: string
  guestEmail: string
  checkIn: string
  checkOut: string
  guests: number
  rooms: number
  amount: number
  status: BookingStatus
  createdAt: string
}

export interface SelectedRoom {
  room: Room
  quantity: number
}

export interface SearchQuery {
  destination: string
  checkIn: string
  checkOut: string
  adults: number
  children: number
  rooms: number
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: 'customer' | 'admin'
  address?: string
  city?: string
  state?: string
  country?: string
  avatar?: string
}

export interface AppNotification {
  id: string
  message: string
  date: string
  read: boolean
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  bookings: number
  blocked: boolean
}

export interface Staff {
  id: string
  name: string
  email: string
  phone: string
  role: 'Manager' | 'Receptionist' | 'Housekeeping' | 'Concierge'
  status: 'Active' | 'Inactive'
}

export interface Payment {
  id: string
  bookingRef: string
  customer: string
  amount: number
  method: 'Card' | 'UPI' | 'Net Banking' | 'Pay at Hotel'
  status: 'Paid' | 'Pending' | 'Refunded' | 'Failed'
  date: string
}

export interface Offer {
  id: string
  name: string
  code: string
  discountType: 'Percentage' | 'Flat'
  value: number
  minAmount: number
  startDate: string
  endDate: string
  status: 'Active' | 'Inactive'
}
