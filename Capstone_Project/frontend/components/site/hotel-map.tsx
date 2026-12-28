'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '../kit'

export const HotelMap = dynamic(() => import('./hotel-map-inner'), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
})
