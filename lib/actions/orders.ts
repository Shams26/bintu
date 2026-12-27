'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCatalog } from '@/lib/storefront'
import { buildLine, computeBagTotals, type BagLine } from '@/lib/bag'

export interface OrderItemInput {
  slug: string
  colorway: string
  quantity: number
}

export interface PlaceOrderInput {
  customerName: string
  customerPhone: string
  deliveryAddress: string
  deliveryNote?: string
  items: OrderItemInput[]
}

export interface PlaceOrderResult {
  ok: boolean
  message?: string
  order?: {
    reference: string
    subtotal: number
    discount: number
    total: number
  }
}

export interface TrackOrderState {
  status: 'idle' | 'error' | 'success'
  message?: string
  order?: {
    reference: string
    status: string
    createdAt: string
    total: number
    items: { name: string; colorway: string; quantity: number; image: string | null }[]
  }
}

export async function trackOrder(_previous: TrackOrderState, formData: FormData): Promise<TrackOrderState> {
  const reference = clean(formData.get('reference'), 40).toUpperCase()
  if (!/^BA-[A-Z0-9]{8}$/.test(reference)) {
    return { status: 'error', message: 'Enter the order reference shown after checkout, for example BA-8FD93CF2.' }
  }

  try {
    const supabase = createAdminClient()
    const { data: order, error } = await supabase
      .from('store_orders')
      .select('reference,status,created_at,total,store_order_items(id,product_slug,product_name,colorway,quantity)')
      .eq('reference', reference)
      .maybeSingle()
    if (error) throw error
    if (!order) return { status: 'error', message: 'We could not find that order reference.' }

    const slugs = (order.store_order_items ?? []).map((item) => item.product_slug)
    const { data: products } = await supabase
      .from('store_products')
      .select('slug,store_product_colorways(name,image_url,display_order)')
      .in('slug', slugs)
    const images = new Map<string, { name: string; image: string }[]>()
    for (const product of products ?? []) {
      images.set(product.slug, (product.store_product_colorways ?? []).sort((a, b) => a.display_order - b.display_order).map((item) => ({ name: item.name, image: item.image_url })))
    }

    return {
      status: 'success',
      order: {
        reference: order.reference,
        status: order.status,
        createdAt: order.created_at,
        total: order.total,
        items: (order.store_order_items ?? []).map((item) => {
          const choices = images.get(item.product_slug) ?? []
          return { name: item.product_name, colorway: item.colorway, quantity: item.quantity, image: choices.find((choice) => choice.name === item.colorway)?.image ?? choices[0]?.image ?? null }
        }),
      },
    }
  } catch (error) {
    console.error('[orders] Could not track order:', error)
    return { status: 'error', message: 'Order tracking is temporarily unavailable. Please try again.' }
  }
}

const MAX_LINES = 30

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function createReference(): string {
  return `BA-${randomBytes(4).toString('hex').toUpperCase()}`
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const customerName = clean(input?.customerName, 80)
  const customerPhone = clean(input?.customerPhone, 24)
  const deliveryAddress = clean(input?.deliveryAddress, 400)
  const deliveryNote = clean(input?.deliveryNote, 300)
  const rawItems = Array.isArray(input?.items) ? input.items.slice(0, MAX_LINES) : []

  if (customerName.length < 2) {
    return { ok: false, message: 'Please enter the name the order is for.' }
  }
  if (!/^[0-9+()\-\s]{7,20}$/.test(customerPhone)) {
    return { ok: false, message: 'Please enter a valid phone number we can call.' }
  }
  if (deliveryAddress.length < 10) {
    return { ok: false, message: 'Please enter a full delivery address.' }
  }
  if (rawItems.length === 0) {
    return { ok: false, message: 'Your bag is empty.' }
  }

  // Prices, discounts and quantity ceilings are always recomputed on the server.
  const catalog = await getCatalog()
  const lines: BagLine[] = []

  for (const raw of rawItems) {
    const slug = clean(raw?.slug, 120)
    const colorway = clean(raw?.colorway, 80)
    const quantity = Math.floor(Number(raw?.quantity))
    if (!slug || !Number.isFinite(quantity) || quantity < 1) continue

    const product = catalog.find((item) => item.slug === slug)
    if (!product) continue

    const line = buildLine(product, colorway, quantity)
    if (!line) continue

    const existing = lines.find((item) => item.id === line.id)
    if (existing) {
      existing.quantity = Math.min(
        existing.maxQuantity,
        existing.quantity + line.quantity,
      )
    } else {
      lines.push(line)
    }
  }

  if (lines.length === 0) {
    return {
      ok: false,
      message: 'None of those items are available right now. Please refresh your bag.',
    }
  }

  const totals = computeBagTotals(lines)
  const supabase = createAdminClient()

  let orderId: string | null = null
  let reference = ''

  for (let attempt = 0; attempt < 3 && !orderId; attempt += 1) {
    reference = createReference()
    const { data, error } = await supabase
      .from('store_orders')
      .insert({
        reference,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        delivery_note: deliveryNote || null,
        subtotal: totals.subtotal,
        discount: totals.discount,
        total: totals.total,
        status: 'pending',
      })
      .select('id')
      .single()

    if (data?.id) {
      orderId = data.id
      break
    }
    if (error && error.code !== '23505') {
      console.error('[orders] Could not save order:', error.message)
      return { ok: false, message: 'We could not save your order. Please try again.' }
    }
  }

  if (!orderId) {
    return { ok: false, message: 'We could not save your order. Please try again.' }
  }

  const { error: itemsError } = await supabase.from('store_order_items').insert(
    lines.map((line) => ({
      order_id: orderId,
      product_slug: line.slug,
      product_name: line.name,
      colorway: line.colorway,
      unit_label: line.unit === 'yd' ? 'per yard' : 'per piece',
      unit_price: line.unitPrice,
      quantity: line.quantity,
      line_total: line.unitPrice * line.quantity,
    })),
  )

  if (itemsError) {
    console.error('[orders] Could not save order items:', itemsError.message)
    await supabase.from('store_orders').delete().eq('id', orderId)
    return { ok: false, message: 'We could not save your order. Please try again.' }
  }

  for (const line of lines) {
    const { data: product } = await supabase
      .from('store_products')
      .select('id,stock')
      .eq('slug', line.slug)
      .maybeSingle()

    if (!product) continue

    await supabase
      .from('store_products')
      .update({
        stock: Math.max(0, product.stock - line.quantity),
        updated_at: new Date().toISOString(),
      })
      .eq('id', product.id)
  }

  revalidatePath('/admin26/dashboard')
  revalidatePath('/admin26/orders')

  return {
    ok: true,
    order: {
      reference,
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: totals.total,
    },
  }
}
