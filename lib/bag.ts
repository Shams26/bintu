import type { Colorway, Product, Unit } from './catalog'

export interface BagLine {
  id: string
  slug: string
  name: string
  image: string
  colorway: string
  colorHex: string
  unit: Unit
  unitPrice: number
  quantity: number
  maxQuantity: number
}

export const BAG_PROMOTION = {
  rate: 0.1,
  minUnits: 3,
  label: '10% off 3+ yards or pieces',
} as const

export interface BagTotals {
  itemCount: number
  subtotal: number
  discountRate: number
  discount: number
  total: number
  unitsToDiscount: number
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function clampQuantity(product: Product, quantity: number): number {
  const ceiling = Math.min(product.maxQuantity, product.stock)
  const rounded = Number.isFinite(quantity) ? Math.round(quantity) : 1
  return Math.min(Math.max(rounded, 1), Math.max(ceiling, 1))
}

export function getLineId(product: Product, colorway: Colorway): string {
  return `${product.slug}__${slugify(colorway.name)}`
}

/**
 * Builds a bag line from catalogue data so prices, names and stock limits can
 * never be supplied by the browser.
 */
export function buildLine(
  product: Product,
  colorwayName: string,
  quantity: number,
): BagLine | null {
  const colorway =
    product.colorways.find(
      (item) => item.name.toLowerCase() === colorwayName.toLowerCase(),
    ) ?? product.colorways[0]
  if (!colorway || product.stock <= 0) return null

  return {
    id: getLineId(product, colorway),
    slug: product.slug,
    name: product.name,
    image: colorway.image,
    colorway: colorway.name,
    colorHex: colorway.hex,
    unit: product.unit,
    unitPrice: product.price,
    quantity: clampQuantity(product, quantity),
    maxQuantity: Math.min(product.maxQuantity, product.stock),
  }
}

export function computeBagTotals(lines: BagLine[]): BagTotals {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = lines.reduce(
    (sum, line) => sum + line.unitPrice * line.quantity,
    0,
  )
  const discountRate = itemCount >= BAG_PROMOTION.minUnits ? BAG_PROMOTION.rate : 0
  const discount = Math.round(subtotal * discountRate)

  return {
    itemCount,
    subtotal,
    discountRate,
    discount,
    total: subtotal - discount,
    unitsToDiscount: Math.max(0, BAG_PROMOTION.minUnits - itemCount),
  }
}
