'use client'

import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './auth-context'
import { BookingProvider } from './booking-context'
import { ThemeProvider } from './theme-context'
import { UserDataProvider } from './user-data-context'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserDataProvider>
          <BookingProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                className: '!bg-card !text-card-foreground !border !border-border !shadow-lg',
                success: { iconTheme: { primary: 'var(--primary)', secondary: 'var(--primary-foreground)' } },
              }}
            />
          </BookingProvider>
        </UserDataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
