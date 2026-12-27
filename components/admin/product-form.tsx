'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { CircleAlert, Plus, Trash2 } from 'lucide-react'
import { saveProduct, type ActionState } from '@/lib/actions/admin-store'
import type { Product } from '@/lib/catalog'
import type { ProductFormOptions } from '@/lib/admin/queries'

interface ColorwayDraft {
  name: string
  hex: string
  image: string
}

const initialState: ActionState = { status: 'idle' }
const FALLBACK_HEX = '#8b2fc9'

export function ProductForm({
  mode,
  product,
  options,
}: {
  mode: 'create' | 'edit'
  product?: Product
  options: ProductFormOptions
}) {
  const [state, formAction, pending] = useActionState(saveProduct, initialState)
  const categoryOptions = product?.categoryLabel && !options.categories.some((category) => category.name === product.categoryLabel)
    ? [{ slug: 'current', name: product.categoryLabel }, ...options.categories]
    : options.categories
  const [colorways, setColorways] = useState<ColorwayDraft[]>(
    product?.colorways.length
      ? product.colorways.map((colorway) => ({
          name: colorway.name,
          hex: colorway.hex,
          image: colorway.image,
        }))
      : [{ name: '', hex: FALLBACK_HEX, image: '' }],
  )

  function updateColorway(index: number, patch: Partial<ColorwayDraft>) {
    setColorways((current) =>
      current.map((colorway, position) =>
        position === index ? { ...colorway, ...patch } : colorway,
      ),
    )
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4"
      noValidate
    >
      <input type="hidden" name="mode" value={mode} />
      {mode === 'edit' && product ? (
        <input type="hidden" name="originalSlug" value={product.slug} />
      ) : null}

      {state.status === 'error' && state.message ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-[rgba(240,96,63,0.4)] bg-[rgba(240,96,63,0.12)] px-4 py-3 text-sm leading-snug text-[#ffb9a8]"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{state.message}</span>
        </p>
      ) : null}

      <section className="admin-surface p-4 md:p-5" aria-labelledby="identity-heading">
        <h2 id="identity-heading" className="text-sm font-bold text-[var(--admin-text)]">
          Identity
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="admin-field-label">
              Product name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              maxLength={120}
              defaultValue={product?.name ?? ''}
              placeholder="e.g. Crushed Panne Velvet"
              className="admin-field"
            />
          </div>
          <div>
            <label htmlFor="productImage" className="admin-field-label">
              Product image
            </label>
            <input
              id="productImage"
              name="productImage"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              required={mode === 'create'}
              className="admin-field file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--admin-brand)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <p className="mt-1.5 text-[0.6875rem] leading-snug text-[var(--admin-muted)]">
              Choose the cover image from your device. JPG, PNG, WEBP or GIF up to 8 MB.
              {product ? ' Choose a new file to replace the current cover image.' : ''}
            </p>
          </div>
          <div>
            <label htmlFor="department" className="admin-field-label">
              Department
            </label>
            <select
              id="department"
              name="department"
              defaultValue={product?.category ?? 'fabric'}
              className="admin-field"
            >
              {options.departments.map((department) => (
                <option key={department.slug} value={department.slug}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="category" className="admin-field-label">
              Product category
            </label>
            <select
              id="category"
              name="category"
              defaultValue={product?.categoryLabel ?? ''}
              className="admin-field"
            >
              <option value="">Choose a category</option>
              {categoryOptions.map((category) => (
                <option key={category.slug} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[0.6875rem] leading-snug text-[var(--admin-muted)]">
              Categories are managed from Catalogue setup.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="badge" className="admin-field-label">
              Badge <span className="normal-case tracking-normal text-[var(--admin-muted)]">(optional)</span>
            </label>
            <input
              id="badge"
              name="badge"
              type="text"
              maxLength={24}
              defaultValue={product?.badge ?? ''}
              placeholder="Bestseller, New in, Mill lot…"
              className="admin-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="description" className="admin-field-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={4}
              maxLength={2000}
              defaultValue={product?.description ?? ''}
              placeholder="Drape, weight, best uses — what makes this fabric or tool worth buying."
              className="admin-field"
            />
          </div>
        </div>
      </section>

      <section className="admin-surface p-4 md:p-5" aria-labelledby="pricing-heading">
        <h2 id="pricing-heading" className="text-sm font-bold text-[var(--admin-text)]">
          Pricing &amp; unit
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="price" className="admin-field-label">
              Price (₦)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              required
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={product?.price ?? ''}
              placeholder="6590"
              className="admin-field tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="compareAtPrice" className="admin-field-label">
              Compare at (₦)
            </label>
            <input
              id="compareAtPrice"
              name="compareAtPrice"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={product?.compareAtPrice ?? ''}
              placeholder="Optional"
              className="admin-field tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="unit" className="admin-field-label">
              Sold by
            </label>
            <select
              id="unit"
              name="unit"
              defaultValue={product?.unit ?? 'yd'}
              className="admin-field"
            >
              <option value="yd">Yard — per yard</option>
              <option value="pc">Piece — per piece</option>
            </select>
          </div>
        </div>
      </section>

      <section className="admin-surface p-4 md:p-5" aria-labelledby="stock-heading">
        <h2 id="stock-heading" className="text-sm font-bold text-[var(--admin-text)]">
          Stock &amp; visibility
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="stock" className="admin-field-label">
              Stock on hand
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              required
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={product?.stock ?? 0}
              className="admin-field tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="maxQuantity" className="admin-field-label">
              Max per order
            </label>
            <input
              id="maxQuantity"
              name="maxQuantity"
              type="number"
              required
              inputMode="numeric"
              min={1}
              max={100}
              step={1}
              defaultValue={product?.maxQuantity ?? 10}
              className="admin-field tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="rating" className="admin-field-label">
              Rating (0–5)
            </label>
            <input
              id="rating"
              name="rating"
              type="number"
              inputMode="decimal"
              min={0}
              max={5}
              step={0.1}
              defaultValue={product?.rating ?? 4.5}
              className="admin-field tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="reviewCount" className="admin-field-label">
              Reviews
            </label>
            <input
              id="reviewCount"
              name="reviewCount"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={product?.reviewCount ?? 0}
              className="admin-field tabular-nums"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--admin-line)] px-3.5 py-3">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={Boolean(product?.featured)}
              className="size-4 accent-[var(--admin-brand)]"
            />
            <span>
              <span className="block text-sm font-semibold text-[var(--admin-text)]">Featured</span>
              <span className="block text-xs text-[var(--admin-muted)]">
                Appears in the For You rail on the home page.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--admin-line)] px-3.5 py-3">
            <input
              type="checkbox"
              name="isNew"
              defaultChecked={Boolean(product?.isNew)}
              className="size-4 accent-[var(--admin-brand)]"
            />
            <span>
              <span className="block text-sm font-semibold text-[var(--admin-text)]">New arrival</span>
              <span className="block text-xs text-[var(--admin-muted)]">
                Sorts first under &ldquo;Newest&rdquo; in the shop.
              </span>
            </span>
          </label>
        </div>
      </section>

      <section className="admin-surface p-4 md:p-5" aria-labelledby="colorways-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="colorways-heading" className="text-sm font-bold text-[var(--admin-text)]">
              Colourways
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--admin-muted)]">
              Pick from the available colours or enter a custom colour. Upload an image for each
              colourway; the first one becomes the cover image.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setColorways((current) => [
                ...current,
                { name: '', hex: FALLBACK_HEX, image: '' },
              ])
            }
            className="admin-btn admin-btn-ghost admin-btn-sm"
          >
            <Plus className="size-3.5" aria-hidden />
            Add colourway
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {colorways.map((colorway, index) => (
            <div
              key={index}
              className="rounded-2xl border border-[var(--admin-line)] bg-white/[0.02] p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  name="colorwayHex"
                  value={colorway.hex}
                  onChange={(event) => updateColorway(index, { hex: event.target.value })}
                  aria-label={`Swatch for colourway ${index + 1}`}
                  className="h-11 w-12 shrink-0 cursor-pointer rounded-xl border border-[var(--admin-line)] bg-transparent p-1"
                />
                <input
                  type="text"
                  name="colorwayName"
                  value={colorway.name}
                  onChange={(event) => updateColorway(index, { name: event.target.value })}
                  maxLength={40}
                  placeholder="Colourway name, e.g. Navy"
                  aria-label={`Name for colourway ${index + 1}`}
                  className="admin-field"
                />
                {colorways.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setColorways((current) => current.filter((_, position) => position !== index))
                    }
                    aria-label={`Remove colourway ${index + 1}`}
                    className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--admin-line)] text-[var(--admin-muted)] transition hover:border-[rgba(240,96,63,0.5)] hover:text-[#ffb4a2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                ) : null}
              </div>
              {options.colors.length > 0 ? (
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label={`Available colours for colourway ${index + 1}`}>
                  {options.colors.map((color) => {
                    const picked = colorway.name === color.name && colorway.hex.toLowerCase() === color.hex.toLowerCase()
                    return (
                      <label key={`${color.name}-${color.hex}`} className={`relative cursor-pointer overflow-hidden rounded-xl border ${picked ? 'border-[var(--admin-brand)] ring-2 ring-[var(--admin-brand)]/40' : 'border-[var(--admin-line)]'} bg-black/10`}>
                        <input
                          type="radio"
                          name={`colorPick-${index}`}
                          value={color.name}
                          checked={picked}
                          onChange={() => updateColorway(index, { name: color.name, hex: color.hex, image: colorway.image })}
                          className="sr-only"
                        />
                        <span className="relative block h-16">
                          <img src={color.image} alt="" className="h-full w-full object-cover" />
                          <span className="absolute inset-x-1 bottom-1 rounded-md bg-black/65 px-1.5 py-1 text-[0.65rem] font-semibold text-white">{color.name}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              ) : null}
              <input type="hidden" name="colorwayExistingImage" value={colorway.image} />
              <label className="mt-2 block">
                <span className="admin-field-label">Product image</span>
                <input
                  type="file"
                  name="colorwayImage"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  required={mode === 'create' && !colorway.image}
                  aria-label={`Upload image for colourway ${index + 1}`}
                  className="admin-field file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--admin-brand)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                />
                <span className="mt-1 block text-[0.6875rem] text-[var(--admin-muted)]">
                  {colorway.image
                    ? 'Choose a new file to replace the current image, or leave it unchanged.'
                    : 'JPG, PNG, WEBP or GIF · up to 8 MB'}
                </span>
              </label>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <button type="submit" disabled={pending} className="admin-btn admin-btn-lg w-full sm:w-auto sm:px-6">
          {pending ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Create product'}
        </button>
        <Link href="/admin26/products" className="admin-btn admin-btn-ghost admin-btn-lg w-full sm:w-auto sm:px-6">
          Cancel
        </Link>
      </div>
    </form>
  )
}
