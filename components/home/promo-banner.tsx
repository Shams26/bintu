import Image from 'next/image'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const HERO_IMAGE =
  'https://rdonzhcrcjtxclacygzc.supabase.co/storage/v1/object/public/project-media/Luxurious%20Islamic%20Textiles%20and%20Festive%20Ensemble.png'

export function PromoBanner() {
  return (
    <Reveal>
      <section
        aria-labelledby="promo-heading"
        className="relative overflow-hidden rounded-[1.5rem] bg-card shadow-sm ring-1 ring-border/50 md:rounded-[2rem]"
      >
        <div className="relative z-10 flex min-h-[136px] flex-col items-start justify-center p-3.5 pr-[40%] sm:min-h-[172px] sm:pr-[44%] md:min-h-[250px] md:p-8 md:pr-[44%] lg:p-10 lg:pr-[44%]">
          <p className="hidden text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary md:block">
            Season edit · up to 70% off
          </p>
          <h2
            id="promo-heading"
            className="text-balance text-[1.0625rem] font-extrabold leading-[1.15] tracking-tight sm:text-2xl md:mt-2 md:text-4xl lg:text-5xl"
          >
            Save <span className="text-primary">70%</span> on premium fabrics.
          </h2>
          <p className="mt-3 hidden max-w-md text-pretty text-sm leading-relaxed text-muted-foreground md:block">
            Velvets, linens and crepes at mill-direct prices — cut to the yard,
            delivered nationwide.
          </p>
          <Link
            href="/shop"
            className={cn(
              pillPrimary,
              'mt-2.5 h-9 px-4 text-[0.8125rem] md:mt-5 md:h-11 md:px-6 md:text-sm',
            )}
          >
            Buy Now
          </Link>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[44%]">
          <Image
            src={HERO_IMAGE}
            alt="Luxurious Islamic textiles and festive ensembles"
            fill
            priority
            sizes="(min-width: 768px) 520px, 50vw"
            className="object-contain object-right-bottom p-1 md:p-4"
          />
        </div>
      </section>
    </Reveal>
  )
}
