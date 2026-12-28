import type {
  AppNotification,
  Booking,
  Customer,
  Hotel,
  Offer,
  Payment,
  Review,
  Room,
  Staff,
} from './types'

function makeRooms(hotelId: string, base: number): Room[] {
  return [
    {
      id: `${hotelId}-std`,
      name: 'Garden Twin',
      type: 'Standard',
      description:
        'A bright, calm room with two single beds, a work desk and a rain shower.',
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
      description:
        'Spacious king room with a view, plush linens, a reading nook and a minibar.',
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
      description:
        'Separate living room, butler service, lounge access and a deep soaking tub.',
      price: Math.round(base * 2.3),
      capacity: 4,
      bedType: '1 King bed + sofa bed',
      available: 2,
      image: '/images/room-suite.png',
      amenities: ['Wi-Fi', 'AC', 'Butler', 'Lounge access', 'Bathtub'],
    },
  ]
}

const gallery = (main: string) => [
  main,
  '/images/hotel-lobby.png',
  '/images/room-deluxe.png',
  '/images/hotel-restaurant.png',
  '/images/room-suite.png',
]

export const hotels: Hotel[] = [
  {
    id: 'azure-cove-goa',
    name: 'Azure Cove Resort',
    city: 'Goa',
    country: 'India',
    address: 'Candolim Beach Road, North Goa 403515',
    description:
      'A barefoot-luxury beach resort with whitewashed villas, a lagoon pool and sunsets over the Arabian Sea. Steps from the sand, minutes from the flea markets.',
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
    description:
      'Glass-and-steel high-rise on the Queen’s Necklace. Sky bar, executive lounge and rooms that frame the sea from floor to ceiling.',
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
    description:
      'Teak cottages on stilts over the Vembanad backwaters. Ayurvedic spa, sunrise canoe rides and a kitchen that cooks what the morning market brings.',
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
    tags: ['nature', 'wellness', 'romantic', 'quiet'],
  },
  {
    id: 'rosewater-haveli-jaipur',
    name: 'Rosewater Haveli',
    city: 'Jaipur',
    country: 'India',
    address: 'Amer Road, Pink City, Jaipur 302002',
    description:
      'A restored 19th-century haveli of carved sandstone and hand-painted frescoes, with a courtyard pool and rooftop dinners facing Nahargarh Fort.',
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
    description:
      'A timber lodge among deodars with fireplaces in every room, a heated plunge pool and guided treks to Jogini Falls.',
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
    description:
      'A green-roofed business hotel with a five-storey garden atrium, co-working lounge and a rooftop brewery minutes from the metro.',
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
    tags: ['business', 'city', 'budget'],
  },
]

export const destinations = [
  { name: 'Goa', hotels: 1, image: '/images/hotel-goa.png', tagline: 'Beaches & sunsets' },
  { name: 'Jaipur', hotels: 1, image: '/images/hotel-jaipur.png', tagline: 'Palaces & bazaars' },
  { name: 'Alleppey', hotels: 1, image: '/images/hotel-kerala.png', tagline: 'Backwaters & spas' },
  { name: 'Manali', hotels: 1, image: '/images/hotel-manali.png', tagline: 'Peaks & pines' },
  { name: 'Mumbai', hotels: 1, image: '/images/hotel-mumbai.png', tagline: 'Sea-facing skyline' },
  { name: 'Bangalore', hotels: 1, image: '/images/hotel-bangalore.png', tagline: 'Gardens & craft beer' },
]

export const reviews: Review[] = [
  { id: 'r1', hotelId: 'azure-cove-goa', author: 'Ananya Rao', rating: 5, title: 'Sunsets every evening', body: 'The villa opened straight onto the pool. Staff remembered our names by day two.', date: '2026-11-18' },
  { id: 'r2', hotelId: 'azure-cove-goa', author: 'Rahul Mehta', rating: 4, title: 'Great for families', body: 'Kids club was excellent. Breakfast spread could be faster on weekends.', date: '2026-10-02' },
  { id: 'r3', hotelId: 'marine-crest-mumbai', author: 'Sara Khan', rating: 5, title: 'That view', body: 'Woke up to the whole bay. Executive lounge is worth the upgrade.', date: '2026-12-01' },
  { id: 'r4', hotelId: 'backwater-haven-kerala', author: 'Vikram Iyer', rating: 5, title: 'Pure calm', body: 'Sunrise canoe ride was the highlight of our trip. Spa is authentic.', date: '2026-09-21' },
  { id: 'r5', hotelId: 'rosewater-haveli-jaipur', author: 'Meera Joshi', rating: 5, title: 'Living in a museum', body: 'Every corner is beautiful. Rooftop dinner facing the fort is unforgettable.', date: '2026-11-30' },
  { id: 'r6', hotelId: 'pinecrest-lodge-manali', author: 'Arjun Singh', rating: 4, title: 'Cozy and warm', body: 'Fireplace in the room after a day of trekking was perfect.', date: '2026-12-10' },
  { id: 'r7', hotelId: 'garden-atrium-bangalore', author: 'Priya Nair', rating: 4, title: 'Ideal for work trips', body: 'Fast Wi-Fi, quiet rooms and the rooftop brewery is a bonus.', date: '2026-08-14' },
]

export const sampleBookings: Booking[] = [
  { id: 'AUR-48213', hotelId: 'azure-cove-goa', hotelName: 'Azure Cove Resort', roomName: 'Deluxe King', guestName: 'Ananya Rao', guestEmail: 'ananya@example.com', checkIn: '2027-01-14', checkOut: '2027-01-18', guests: 2, rooms: 1, amount: 60900, status: 'Confirmed', createdAt: '2026-12-20' },
  { id: 'AUR-48190', hotelId: 'rosewater-haveli-jaipur', hotelName: 'Rosewater Haveli', roomName: 'Signature Suite', guestName: 'Ananya Rao', guestEmail: 'ananya@example.com', checkIn: '2026-10-05', checkOut: '2026-10-08', guests: 2, rooms: 1, amount: 85500, status: 'Completed', createdAt: '2026-09-11' },
  { id: 'AUR-48102', hotelId: 'pinecrest-lodge-manali', hotelName: 'Pinecrest Lodge', roomName: 'Garden Twin', guestName: 'Ananya Rao', guestEmail: 'ananya@example.com', checkIn: '2026-08-02', checkOut: '2026-08-05', guests: 2, rooms: 1, amount: 19100, status: 'Cancelled', createdAt: '2026-07-15' },
  { id: 'AUR-48230', hotelId: 'marine-crest-mumbai', hotelName: 'Marine Crest Towers', roomName: 'Deluxe King', guestName: 'Rahul Mehta', guestEmail: 'rahul@example.com', checkIn: '2027-01-02', checkOut: '2027-01-04', guests: 1, rooms: 1, amount: 42500, status: 'Pending', createdAt: '2026-12-24' },
  { id: 'AUR-48228', hotelId: 'backwater-haven-kerala', hotelName: 'Backwater Haven', roomName: 'Signature Suite', guestName: 'Sara Khan', guestEmail: 'sara@example.com', checkIn: '2027-02-10', checkOut: '2027-02-14', guests: 3, rooms: 1, amount: 67300, status: 'Confirmed', createdAt: '2026-12-22' },
  { id: 'AUR-48225', hotelId: 'garden-atrium-bangalore', hotelName: 'The Garden Atrium', roomName: 'Garden Twin', guestName: 'Vikram Iyer', guestEmail: 'vikram@example.com', checkIn: '2026-12-29', checkOut: '2026-12-31', guests: 2, rooms: 2, amount: 19800, status: 'Pending', createdAt: '2026-12-21' },
  { id: 'AUR-48219', hotelId: 'azure-cove-goa', hotelName: 'Azure Cove Resort', roomName: 'Garden Twin', guestName: 'Meera Joshi', guestEmail: 'meera@example.com', checkIn: '2026-12-30', checkOut: '2027-01-03', guests: 4, rooms: 2, amount: 84000, status: 'Confirmed', createdAt: '2026-12-18' },
  { id: 'AUR-48201', hotelId: 'rosewater-haveli-jaipur', hotelName: 'Rosewater Haveli', roomName: 'Deluxe King', guestName: 'Arjun Singh', guestEmail: 'arjun@example.com', checkIn: '2026-11-20', checkOut: '2026-11-22', guests: 2, rooms: 1, amount: 35900, status: 'Completed', createdAt: '2026-11-01' },
]

export const customers: Customer[] = [
  { id: 'C-1001', name: 'Ananya Rao', email: 'ananya@example.com', phone: '+91 98450 12345', bookings: 3, blocked: false },
  { id: 'C-1002', name: 'Rahul Mehta', email: 'rahul@example.com', phone: '+91 98201 55432', bookings: 5, blocked: false },
  { id: 'C-1003', name: 'Sara Khan', email: 'sara@example.com', phone: '+91 99300 77881', bookings: 2, blocked: false },
  { id: 'C-1004', name: 'Vikram Iyer', email: 'vikram@example.com', phone: '+91 90080 22119', bookings: 7, blocked: false },
  { id: 'C-1005', name: 'Meera Joshi', email: 'meera@example.com', phone: '+91 98111 90012', bookings: 1, blocked: true },
  { id: 'C-1006', name: 'Arjun Singh', email: 'arjun@example.com', phone: '+91 97170 33456', bookings: 4, blocked: false },
]

export const staffMembers: Staff[] = [
  { id: 'S-01', name: 'Kavya Menon', email: 'kavya@madhupadma.in', phone: '+91 90000 11111', role: 'Manager', status: 'Active' },
  { id: 'S-02', name: 'Rohan Das', email: 'rohan@madhupadma.in', phone: '+91 90000 22222', role: 'Receptionist', status: 'Active' },
  { id: 'S-03', name: 'Fatima Sheikh', email: 'fatima@madhupadma.in', phone: '+91 90000 33333', role: 'Concierge', status: 'Active' },
  { id: 'S-04', name: 'Suresh Kumar', email: 'suresh@madhupadma.in', phone: '+91 90000 44444', role: 'Housekeeping', status: 'Inactive' },
]

export const payments: Payment[] = [
  { id: 'TXN-90311', bookingRef: 'AUR-48213', customer: 'Ananya Rao', amount: 60900, method: 'Card', status: 'Paid', date: '2026-12-20' },
  { id: 'TXN-90330', bookingRef: 'AUR-48230', customer: 'Rahul Mehta', amount: 42500, method: 'Pay at Hotel', status: 'Pending', date: '2026-12-24' },
  { id: 'TXN-90328', bookingRef: 'AUR-48228', customer: 'Sara Khan', amount: 67300, method: 'UPI', status: 'Paid', date: '2026-12-22' },
  { id: 'TXN-90325', bookingRef: 'AUR-48225', customer: 'Vikram Iyer', amount: 19800, method: 'Net Banking', status: 'Pending', date: '2026-12-21' },
  { id: 'TXN-90319', bookingRef: 'AUR-48219', customer: 'Meera Joshi', amount: 84000, method: 'Card', status: 'Paid', date: '2026-12-18' },
  { id: 'TXN-90102', bookingRef: 'AUR-48102', customer: 'Ananya Rao', amount: 19100, method: 'UPI', status: 'Refunded', date: '2026-07-15' },
]

export const offers: Offer[] = [
  { id: 'O-1', name: 'Winter Escape', code: 'WINTER15', discountType: 'Percentage', value: 15, minAmount: 10000, startDate: '2026-12-01', endDate: '2027-02-28', status: 'Active' },
  { id: 'O-2', name: 'First Stay', code: 'WELCOME1000', discountType: 'Flat', value: 1000, minAmount: 5000, startDate: '2026-01-01', endDate: '2027-12-31', status: 'Active' },
  { id: 'O-3', name: 'Monsoon Retreat', code: 'MONSOON20', discountType: 'Percentage', value: 20, minAmount: 15000, startDate: '2026-06-01', endDate: '2026-09-30', status: 'Inactive' },
]

export const initialNotifications: AppNotification[] = [
  { id: 'n1', message: 'Your stay at Azure Cove Resort is confirmed.', date: '2026-12-20', read: false },
  { id: 'n2', message: 'WINTER15: 15% off stays above ₹10,000 until Feb 28.', date: '2026-12-15', read: false },
  { id: 'n3', message: 'Rate your recent stay at Rosewater Haveli.', date: '2026-10-09', read: true },
]

export const monthlyStats = [
  { month: 'Jul', bookings: 182, revenue: 1840000 },
  { month: 'Aug', bookings: 205, revenue: 2120000 },
  { month: 'Sep', bookings: 168, revenue: 1710000 },
  { month: 'Oct', bookings: 231, revenue: 2560000 },
  { month: 'Nov', bookings: 264, revenue: 2980000 },
  { month: 'Dec', bookings: 312, revenue: 3640000 },
]

export const faqs = [
  { q: 'What is the check-in and check-out time?', a: 'Standard check-in is 2:00 PM and check-out is 11:00 AM. Early check-in is subject to availability.' },
  { q: 'Can I cancel my booking for free?', a: 'Hotels marked “Free cancellation” allow cancellation up to 48 hours before check-in at no charge.' },
  { q: 'Which payment methods are accepted?', a: 'Credit/debit cards, UPI, net banking, and pay-at-hotel for selected properties.' },
  { q: 'How do I apply a coupon?', a: 'Enter your code on the payment page and press Apply. Discounts are reflected in the total immediately.' },
  { q: 'Is breakfast included?', a: 'Look for the “Breakfast included” badge on the hotel card or filter results by it.' },
  { q: 'Can I modify my dates after booking?', a: 'Yes, from My Bookings in your dashboard, subject to room availability and rate differences.' },
]

export const amenityLabels: Record<string, string> = {
  wifi: 'Free Wi-Fi',
  pool: 'Swimming pool',
  restaurant: 'Restaurant',
  parking: 'Parking',
  ac: 'Air conditioning',
  spa: 'Spa',
  gym: 'Fitness centre',
  bar: 'Bar & lounge',
}

export const TAX_RATE = 0.12

export function getHotel(id: string) {
  return hotels.find((h) => h.id === id)
}
