import { ChatWidget } from '@/components/site/chat-widget'
import { Footer } from '@/components/site/footer'
import { Navbar } from '@/components/site/navbar'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  )
}
