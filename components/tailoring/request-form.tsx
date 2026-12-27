'use client'

import { useState, useTransition } from 'react'
import { Check, CircleAlert, LoaderCircle, Send } from 'lucide-react'
import {
  submitTailoringRequest,
  type RequestKind,
  type TailoringRequestResult,
} from '@/lib/actions/requests'
import { cardSurface, eyebrow, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const kinds: { value: RequestKind; label: string; hint: string }[] = [
  { value: 'tailoring', label: 'Tailoring', hint: 'Sew a style to my measurements' },
  { value: 'custom', label: 'Custom design', hint: 'I have my own design in mind' },
  { value: 'question', label: 'Question', hint: 'I need advice before ordering' },
]

const fieldClassName =
  'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40'

export function RequestForm() {
  const [kind, setKind] = useState<RequestKind>('tailoring')
  const [result, setResult] = useState<TailoringRequestResult | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const response = await submitTailoringRequest({
        kind,
        customerName: String(formData.get('customerName') ?? ''),
        customerPhone: String(formData.get('customerPhone') ?? ''),
        style: String(formData.get('style') ?? ''),
        fabric: String(formData.get('fabric') ?? ''),
        measurements: String(formData.get('measurements') ?? ''),
        notes: String(formData.get('notes') ?? ''),
      })
      setResult(response)
      if (response.ok) form.reset()
    })
  }

  if (result?.ok) {
    return (
      <section
        className={cn(cardSurface, 'flex flex-col items-start p-5 md:p-8')}
        aria-live="polite"
      >
        <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-5" aria-hidden />
        </span>
        <h2 className="mt-3.5 font-serif text-[1.5rem] leading-tight md:text-3xl">
          Request received.
        </h2>
        <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
          Our tailoring desk will call the number you shared to talk through your
          style, fabric and quote. Nothing is cut until you approve the price.
        </p>
        <button
          type="button"
          onClick={() => setResult(null)}
          className={cn(pillPrimary, 'mt-5 h-11 px-5')}
        >
          Send another request
        </button>
      </section>
    )
  }

  return (
    <section
      className={cn(cardSurface, 'p-4 md:p-7')}
      aria-labelledby="request-form-heading"
    >
      <p className={eyebrow}>Start your request</p>
      <h2
        id="request-form-heading"
        className="mt-1 font-serif text-[1.5rem] leading-tight md:text-3xl"
      >
        Tell our tailors what you need
      </h2>
      <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
        Share as much or as little as you have — a phone number is all we need
        to start the conversation.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
        <fieldset>
          <legend className="mb-2 text-xs font-semibold">What do you need?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {kinds.map((option) => {
              const selected = kind === option.value
              return (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 transition',
                    selected
                      ? 'border-primary bg-primary-soft ring-1 ring-primary/30'
                      : 'border-border/70 bg-background hover:border-primary/40',
                  )}
                >
                  <input
                    type="radio"
                    name="kind"
                    value={option.value}
                    checked={selected}
                    onChange={() => setKind(option.value)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      'mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition',
                      selected ? 'border-primary bg-primary' : 'border-input',
                    )}
                  >
                    {selected ? <span className="size-1.5 rounded-full bg-primary-foreground" /> : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-tight">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {option.hint}
                    </span>
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="request-name" className="mb-1.5 block text-xs font-semibold">
              Full name
            </label>
            <input
              id="request-name"
              name="customerName"
              type="text"
              required
              autoComplete="name"
              maxLength={80}
              placeholder="e.g. Amina Bello"
              className={fieldClassName}
            />
          </div>
          <div>
            <label htmlFor="request-phone" className="mb-1.5 block text-xs font-semibold">
              Phone number
            </label>
            <input
              id="request-phone"
              name="customerPhone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              maxLength={24}
              placeholder="0803 000 0000"
              className={fieldClassName}
            />
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="request-style" className="mb-1.5 block text-xs font-semibold">
              Style <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="request-style"
              name="style"
              type="text"
              maxLength={160}
              placeholder="e.g. A-line abaya, kaftan, two-piece"
              className={fieldClassName}
            />
          </div>
          <div>
            <label htmlFor="request-fabric" className="mb-1.5 block text-xs font-semibold">
              Fabric <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input
              id="request-fabric"
              name="fabric"
              type="text"
              maxLength={160}
              placeholder="e.g. Navy crushed velvet, 3 yards"
              className={fieldClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="request-measurements" className="mb-1.5 block text-xs font-semibold">
            Measurements <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="request-measurements"
            name="measurements"
            rows={2}
            maxLength={800}
            placeholder="Bust, waist, hips, length, sleeve…"
            className={cn(fieldClassName, 'h-auto resize-y py-2.5 leading-relaxed')}
          />
        </div>

        <div>
          <label htmlFor="request-notes" className="mb-1.5 block text-xs font-semibold">
            Notes <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="request-notes"
            name="notes"
            rows={3}
            maxLength={1000}
            placeholder="Occasion, deadline, colours you love…"
            className={cn(fieldClassName, 'h-auto resize-y py-2.5 leading-relaxed')}
          />
        </div>

        {result && !result.ok && result.message ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-3 text-sm leading-snug text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{result.message}</span>
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className={cn(pillPrimary, 'h-12 w-full disabled:opacity-60 sm:w-auto sm:px-6')}
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <Send className="size-4" aria-hidden />
          )}
          {pending ? 'Sending request…' : 'Send request'}
        </button>
      </form>
    </section>
  )
}
