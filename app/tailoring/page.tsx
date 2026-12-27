import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Camera, Lock, Ruler, Scissors } from 'lucide-react'
import { RequestForm } from '@/components/tailoring/request-form'
import { eyebrow, pillOutline, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Custom tailoring',
  description:
    'Custom-made modest fashion by Bint Aliyy Enterprise — choose your fabric, share your style and let our tailors cut to your measurements.',
}

const steps = [
  {
    number: '01',
    title: 'Choose your fabric',
    copy: 'Pick a velvet, crepe or linen straight from the catalogue — colourway, yards and all.',
    image: '/images/fabric-natural-canvas.jpg',
    alt: 'Folded natural canvas linen',
  },
  {
    number: '02',
    title: 'Share your style',
    copy: 'Bring a design of your own or draw from our house silhouettes for abayas, kaftans and occasion wear.',
    image: '/images/fabric-taupe-twill.jpg',
    alt: 'Taupe stretch twill draped in soft folds',
  },
  {
    number: '03',
    title: 'Measurements & quote',
    copy: 'Send your measurements, receive a quotation, and we only cut once you approve the price.',
    image: '/images/fabric-navy-velvet.jpg',
    alt: 'Folded navy crushed velvet',
  },
]

export default function TailoringPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-4 pt-3 md:px-6 md:pt-8 lg:px-8">
      <header className="max-w-3xl">
        <p className={eyebrow}>Custom tailoring</p>
        <h1 className="mt-1 text-balance font-serif text-[1.5rem] leading-[1.05] md:mt-1.5 md:text-4xl lg:text-5xl">
          Made to measure, made for you.
        </h1>
        <p className="mt-2 max-w-xl text-pretty text-[0.8125rem] leading-relaxed text-muted-foreground md:mt-4 md:text-base">
          Our tailors turn the fabrics in this catalogue into modest fashion
          that fits only you — from everyday abayas to occasion pieces.
        </p>
      </header>

      <ol className="mt-5 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-4">
        {steps.map((step) => (
          <li
            key={step.number}
            className="flex flex-col overflow-hidden rounded-[1.25rem] bg-card shadow-sm ring-1 ring-border/50 md:rounded-[1.75rem]"
          >
            <div className="relative aspect-[16/9] bg-muted md:aspect-[16/10]">
              <Image
                src={step.image}
                alt={step.alt}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-3.5 md:p-5">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.18em] text-primary md:text-[11px] md:tracking-[0.2em]">
                Step {step.number}
              </p>
              <h2 className="mt-1 text-[0.875rem] font-bold tracking-tight md:text-base">
                {step.title}
              </h2>
              <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground md:text-[0.8125rem]">
                {step.copy}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-4 grid gap-3.5 rounded-[1.5rem] bg-foreground p-4 text-background md:mt-8 md:grid-cols-[1.2fr_0.8fr] md:items-center md:p-8">
        <div>
          <p className="text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-background/55 md:text-[11px] md:tracking-[0.22em]">
            The booking wizard
          </p>
          <h2 className="mt-1 text-balance font-serif text-[1.25rem] leading-[1.08] md:mt-1.5 md:text-3xl">
            Six guided steps, one booking reference.
          </h2>
          <p className="mt-2 max-w-xl text-pretty text-[0.8125rem] leading-relaxed text-background/70 md:mt-2.5 md:text-sm">
            Fabric, style, measurements, reference photos, review and submit.
            The wizard opens together with customer accounts, so your
            measurements stay private and every quotation is tracked.
          </p>
        </div>
        <ul className="flex flex-col gap-2.5 text-[0.75rem] text-background/85 md:text-[0.8125rem]">
          <li className="flex items-center gap-2.5 md:gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-background/10 md:size-8">
              <Ruler className="size-3.5 md:size-4" aria-hidden />
            </span>
            Measurements saved once to your profile
          </li>
          <li className="flex items-center gap-2.5 md:gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-background/10 md:size-8">
              <Camera className="size-3.5 md:size-4" aria-hidden />
            </span>
            Reference photos kept in private, consented storage
          </li>
          <li className="flex items-center gap-2.5 md:gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-background/10 md:size-8">
              <Lock className="size-3.5 md:size-4" aria-hidden />
            </span>
            Quotes negotiated and approved before cutting
          </li>
        </ul>
      </section>

      <div className="mt-4 md:mt-8">
        <RequestForm />
      </div>

      <div className="mt-5 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-center">
        <Link href="/shop" className={cn(pillPrimary, 'h-11 px-5')}>
          <Scissors className="size-4" aria-hidden />
          Start with a fabric
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href="/search" className={cn(pillOutline, 'h-11 px-5')}>
          Search the catalogue
        </Link>
      </div>
    </div>
  )
}
