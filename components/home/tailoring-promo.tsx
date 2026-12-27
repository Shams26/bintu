import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'

export function TailoringPromo() {
  return (
    <Reveal className="mt-5 md:mt-12">
      <section className="relative overflow-hidden rounded-[1.5rem] bg-foreground text-background md:rounded-[2rem]">
        <div className="grid gap-4 p-4 md:grid-cols-[1.1fr_0.9fr] md:items-center md:p-8">
          <div>
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-background/55 md:text-[11px] md:tracking-[0.22em]">
              Custom tailoring
            </p>
            <h2 className="mt-1 text-balance font-serif text-[1.25rem] leading-[1.08] md:mt-1.5 md:text-4xl">
              Have it made to measure.
            </h2>
            <p className="mt-2 max-w-md text-pretty text-[0.8125rem] leading-relaxed text-background/70 md:mt-2.5 md:text-sm">
              Pick a fabric, share the style you love and our tailors will cut
              it to your exact measurements.
            </p>
            <Link
              href="/tailoring"
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[0.8125rem] font-semibold text-primary-foreground transition hover:bg-primary/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground md:mt-4 md:h-10 md:gap-2 md:px-4 md:text-sm"
            >
              Explore tailoring
              <ArrowRight className="size-3.5 md:size-4" aria-hidden />
            </Link>
          </div>
          <div className="relative hidden aspect-[5/4] overflow-hidden rounded-2xl md:block">
            <Image
              src="/images/fabric-taupe-twill.jpg"
              alt="Taupe stretch twill draped for tailoring"
              fill
              sizes="(min-width: 768px) 420px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </Reveal>
  )
}
