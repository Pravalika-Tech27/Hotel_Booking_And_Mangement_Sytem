import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2', className)} aria-label="MadhuPadma home">
      <span className="flex size-9 items-center justify-center rounded-full bg-primary font-serif text-lg font-semibold text-primary-foreground">
        M
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight">
        MadhuPadma<span className="text-accent">.</span>
      </span>
    </Link>
  )
}
