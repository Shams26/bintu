import type { Unit } from './catalog'

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

/** Formats a whole-naira amount, e.g. 6590 → ₦6,590 */
export function formatNaira(value: number): string {
  return nairaFormatter.format(Math.round(value))
}

export function formatRating(value: number): string {
  return value.toFixed(1)
}

export function formatFavourites(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
  return `${count}`
}

export function unitNoun(unit: Unit, quantity = 1): string {
  if (unit === 'yd') return quantity === 1 ? 'yard' : 'yards'
  return quantity === 1 ? 'piece' : 'pieces'
}
