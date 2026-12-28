import { Hero } from '@/components/home/hero'
import { Destinations, FeaturedHotels, OffersBanner, Testimonials, WhyUs } from '@/components/home/sections'

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedHotels />
      <Destinations />
      <OffersBanner />
      <WhyUs />
      <Testimonials />
    </>
  )
}
