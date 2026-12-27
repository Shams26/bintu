'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/admin/session'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  ORDER_STATUSES,
  REQUEST_STATUSES,
  type OrderStatus,
  type RequestStatus,
} from '@/lib/admin/queries'

export interface ActionState {
  status: 'idle' | 'error' | 'success'
  message?: string
}

const UNIT_LABELS: Record<string, string> = { yd: 'per yard', pc: 'per piece' }
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PRODUCT_IMAGE_BUCKET = 'project-media'
const MAX_PRODUCT_IMAGE_BYTES = 8 * 1024 * 1024
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

function text(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}

function parseInteger(value: FormDataEntryValue | null): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null
  const parsed = Number(value)
  return Number.isInteger(parsed) ? parsed : null
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

async function uploadProductImage(
  file: File,
  slug: string,
  supabase: ReturnType<typeof createAdminClient>,
): Promise<string> {
  const extension = IMAGE_EXTENSIONS[file.type]
  if (!extension) {
    throw new Error('Product images must be JPG, PNG, WEBP or GIF files.')
  }
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    throw new Error('Each product image must be 8 MB or smaller.')
  }

  const path = `products/${slug}/${randomUUID()}.${extension}`
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
      cacheControl: '31536000',
    })

  if (error) throw new Error(`Could not upload the product image: ${error.message}`)
  return supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl
}

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()

  const mode = formData.get('mode') === 'edit' ? 'edit' : 'create'
  const originalSlug = text(formData, 'originalSlug', 80)
  const name = text(formData, 'name', 120)
  const department = text(formData, 'department', 40)
  const category = text(formData, 'category', 120)
  const description = text(formData, 'description', 2000)
  const badge = text(formData, 'badge', 24)
  const unit = text(formData, 'unit', 8)
  const price = parseInteger(formData.get('price'))
  const compareAtRaw = parseInteger(formData.get('compareAtPrice'))
  const stock = parseInteger(formData.get('stock'))
  const maxQuantity = parseInteger(formData.get('maxQuantity'))
  const reviewCount = parseInteger(formData.get('reviewCount'))
  const ratingRaw = Number(String(formData.get('rating') ?? '').trim())
  const featured = formData.get('featured') === 'on'
  const isNew = formData.get('isNew') === 'on'

  if (name.length < 2) {
    return { status: 'error', message: 'Give the product a name of at least two characters.' }
  }

  const slug = mode === 'edit' && originalSlug ? originalSlug : slugify(name)
  if (!slug || !SLUG_PATTERN.test(slug)) {
    return { status: 'error', message: 'Shorten the product name so a valid URL can be generated.' }
  }
  if (slug === 'new') {
    return { status: 'error', message: '“new” is reserved for the add-product page — pick another slug.' }
  }

  if (!department) return { status: 'error', message: 'Choose a department.' }
  if (!(unit in UNIT_LABELS)) {
    return { status: 'error', message: 'Choose a unit of sale.' }
  }
  if (description.length < 10) {
    return { status: 'error', message: 'Write a description of at least ten characters.' }
  }
  if (price === null || price < 1 || price > 100_000_000) {
    return { status: 'error', message: 'Enter a whole-naira price above zero.' }
  }
  if (compareAtRaw !== null && (compareAtRaw < price || compareAtRaw > 100_000_000)) {
    return {
      status: 'error',
      message: 'A compare-at price must be a whole number at or above the selling price.',
    }
  }
  if (stock === null || stock < 0 || stock > 1_000_000) {
    return { status: 'error', message: 'Enter the stock on hand as a whole number.' }
  }
  if (maxQuantity === null || maxQuantity < 1 || maxQuantity > 100) {
    return { status: 'error', message: 'The per-order limit must be between 1 and 100.' }
  }
  if (reviewCount === null || reviewCount < 0) {
    return { status: 'error', message: 'Review count must be a whole number.' }
  }

  const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(0, Math.round(ratingRaw * 10) / 10)) : 4.5

  const names = formData.getAll('colorwayName')
  const hexes = formData.getAll('colorwayHex')
  const imageFiles = formData.getAll('colorwayImage')
  const existingImages = formData.getAll('colorwayExistingImage')
  const colorways: { name: string; hex: string; image: string }[] = []
  let supabase: ReturnType<typeof createAdminClient>
  try {
    supabase = createAdminClient()
  } catch (error) {
    console.error('[admin] Could not create the Supabase admin client:', error)
    return {
      status: 'error',
      message: 'Product saving is not configured. Add the Supabase service credentials and try again.',
    }
  }
  const { data: departmentRow } = await supabase
    .from('store_departments')
    .select('slug,name')
    .eq('slug', department)
    .maybeSingle()
  if (!departmentRow) return { status: 'error', message: 'Choose a valid store department.' }
  if (!category) return { status: 'error', message: 'Choose a product category.' }

  let coverImage = ''
  const productImage = formData.get('productImage')
  if (productImage instanceof File && productImage.size > 0) {
    try {
      coverImage = await uploadProductImage(productImage, slug, supabase)
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Could not upload the product image.',
      }
    }
  }

  for (let index = 0; index < names.length; index += 1) {
    const colorwayName = String(names[index] ?? '').trim().slice(0, 40)
    const existingImage = String(existingImages[index] ?? '').trim().slice(0, 500)
    const imageFile = imageFiles[index]
    let image = index === 0 ? coverImage || existingImage : existingImage
    if (!colorwayName && !image) continue

    if (!colorwayName) {
      return {
        status: 'error',
        message: 'Every colourway needs a name and an image.',
      }
    }
    if (imageFile instanceof File && imageFile.size > 0) {
      try {
        image = await uploadProductImage(imageFile, slug, supabase)
      } catch (error) {
        return {
          status: 'error',
          message: error instanceof Error ? error.message : 'Could not upload the product image.',
        }
      }
    }
    if (!image) {
      return {
        status: 'error',
        message: 'Every colourway needs an image file.',
      }
    }

    const hexValue = String(hexes[index] ?? '').trim()
    colorways.push({
      name: colorwayName,
      hex: HEX_PATTERN.test(hexValue) ? hexValue.toLowerCase() : '#8b2fc9',
      image,
    })
  }

  if (colorways.length === 0) {
    return { status: 'error', message: 'Add at least one colourway with a name and image.' }
  }

  const row = {
    slug,
    name,
    department_slug: department,
    category_label: category,
    description,
    price,
    compare_at_price: compareAtRaw,
    unit,
    unit_label: UNIT_LABELS[unit],
    rating,
    review_count: reviewCount,
    badge: badge || null,
    stock,
    max_quantity: maxQuantity,
    featured,
    is_new: isNew,
  }

  let productId: string

  if (mode === 'edit') {
    const { data: current, error: currentError } = await supabase
      .from('store_products')
      .select('id,slug')
      .eq('slug', originalSlug)
      .maybeSingle()

    if (currentError) {
      console.error('[admin] Could not load product:', currentError.message)
      return { status: 'error', message: 'Could not save the product right now.' }
    }
    if (!current) {
      return { status: 'error', message: 'That product no longer exists.' }
    }

    if (slug !== current.slug) {
      const { data: clash } = await supabase
        .from('store_products')
        .select('id')
        .eq('slug', slug)
        .maybeSingle()
      if (clash) {
        return { status: 'error', message: 'Another product already uses that URL slug.' }
      }
    }

    const { error: updateError } = await supabase
      .from('store_products')
      .update({ ...row, updated_at: new Date().toISOString() })
      .eq('id', current.id)

    if (updateError) {
      console.error('[admin] Could not update product:', updateError.message)
      return { status: 'error', message: 'Could not save the product right now.' }
    }
    productId = current.id
  } else {
    const { data: clash } = await supabase
      .from('store_products')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()
    if (clash) {
      return { status: 'error', message: 'A product with that URL slug already exists.' }
    }

    const { data: created, error: insertError } = await supabase
      .from('store_products')
      .insert(row)
      .select('id')
      .single()

    if (insertError || !created) {
      console.error('[admin] Could not create product:', insertError?.message)
      return { status: 'error', message: 'Could not create the product right now.' }
    }
    productId = created.id
  }

  const { error: clearError } = await supabase
    .from('store_product_colorways')
    .delete()
    .eq('product_id', productId)
  if (clearError) {
    console.error('[admin] Could not replace colourways:', clearError.message)
    return { status: 'error', message: 'Product saved, but colourways could not be updated.' }
  }

  const { error: colorwayError } = await supabase.from('store_product_colorways').insert(
    colorways.map((colorway, index) => ({
      product_id: productId,
      name: colorway.name,
      hex: colorway.hex,
      image_url: colorway.image,
      display_order: index,
    })),
  )
  if (colorwayError) {
    console.error('[admin] Could not save colourways:', colorwayError.message)
    return { status: 'error', message: 'Product saved, but colourways could not be saved.' }
  }

  revalidatePath('/', 'layout')
  redirect(`/admin26/products?saved=${encodeURIComponent(slug)}`)
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin()

  const slug = text(formData, 'slug', 80)
  if (!slug) redirect('/admin26/products')

  const supabase = createAdminClient()
  const { error } = await supabase.from('store_products').delete().eq('slug', slug)
  if (error) {
    console.error('[admin] Could not delete product:', error.message)
    redirect(`/admin26/products?error=${encodeURIComponent('Could not delete that product.')}`)
  }

  revalidatePath('/', 'layout')
  redirect('/admin26/products?deleted=1')
}

export async function updateOrderStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin()

  const orderId = text(formData, 'orderId', 40)
  const status = text(formData, 'status', 20)

  if (!UUID_PATTERN.test(orderId) || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    return { status: 'error', message: 'Unknown order status.' }
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('store_orders')
    .update({ status: status as OrderStatus, updated_at: new Date().toISOString() })
    .eq('id', orderId)

  if (error) {
    console.error('[admin] Could not update order:', error.message)
    return { status: 'error', message: 'Could not update that order.' }
  }

  revalidatePath('/admin26/orders')
  revalidatePath('/admin26/dashboard')
  return { status: 'success', message: `Order marked as ${status}.` }
}

export async function updateRequestStatus(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin()

  const requestId = text(formData, 'requestId', 40)
  const status = text(formData, 'status', 20)

  if (!UUID_PATTERN.test(requestId) || !(REQUEST_STATUSES as readonly string[]).includes(status)) {
    return { status: 'error', message: 'Unknown request status.' }
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('store_requests')
    .update({ status: status as RequestStatus, updated_at: new Date().toISOString() })
    .eq('id', requestId)

  if (error) {
    console.error('[admin] Could not update request:', error.message)
    return { status: 'error', message: 'Could not update that request.' }
  }

  revalidatePath('/admin26/requests')
  revalidatePath('/admin26/dashboard')
  return { status: 'success', message: `Request marked as ${status}.` }
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin()

  const bankName = text(formData, 'bank_name', 160)
  const accountName = text(formData, 'bank_account_name', 160)
  const accountNumber = text(formData, 'bank_account_number', 160)
  const phone = text(formData, 'support_phone', 160)

  if (phone && !/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    return { status: 'error', message: 'Enter a valid support phone number, or leave it blank.' }
  }

  const supabase = createAdminClient()
  const { data: activePayment } = await supabase
    .from('payment_instructions')
    .select('id')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  const paymentResult = activePayment
    ? await supabase
        .from('payment_instructions')
        .update({
          bank_name: bankName,
          account_holder_name: accountName,
          account_number: accountNumber,
          updated_at: new Date().toISOString(),
        })
        .eq('id', activePayment.id)
    : await supabase.from('payment_instructions').insert({
        bank_name: bankName,
        account_holder_name: accountName,
        account_number: accountNumber,
        is_active: true,
      })
  const { error } = paymentResult
  if (!error) {
    const phoneResult = await supabase.from('store_settings').upsert(
      [
        { key: 'bank_name', value: bankName, updated_at: new Date().toISOString() },
        { key: 'bank_account_name', value: accountName, updated_at: new Date().toISOString() },
        { key: 'bank_account_number', value: accountNumber, updated_at: new Date().toISOString() },
        { key: 'support_phone', value: phone, updated_at: new Date().toISOString() },
      ],
      { onConflict: 'key' },
    )
    if (phoneResult.error) return { status: 'error', message: 'Payment details saved, but support phone could not be saved.' }
  }

  if (error) {
    console.error('[admin] Could not save settings:', error.message)
    return { status: 'error', message: 'Could not save store settings right now.' }
  }

  revalidatePath('/checkout')
  revalidatePath('/admin26/settings')
  return { status: 'success', message: 'Store settings saved.' }
}

const CATALOGUE_TABLES = new Set([
  'store_departments',
  'product_categories',
  'fabric_categories',
  'style_categories',
  'styles',
  'payment_instructions',
])

function catalogueText(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}

export async function saveCatalogueEntry(formData: FormData): Promise<void> {
  await requireAdmin()
  const table = catalogueText(formData, 'table', 40)
  const id = catalogueText(formData, 'id', 80)
  if (!CATALOGUE_TABLES.has(table)) redirect('/admin26/catalogue?error=Unknown+catalogue+table')

  const supabase = createAdminClient()
  const name = catalogueText(formData, 'name', 120)
  if (!name && table !== 'payment_instructions') redirect('/admin26/catalogue?error=Name+is+required')

  let row: Record<string, unknown>
  switch (table) {
    case 'store_departments':
      row = {
        slug: catalogueText(formData, 'slug', 80).toLowerCase(),
        name,
        blurb: catalogueText(formData, 'blurb', 240),
        image_url: catalogueText(formData, 'image_url', 500),
        display_order: Number(catalogueText(formData, 'display_order', 8)) || 0,
      }
      break
    case 'product_categories':
      row = {
        name,
        slug: catalogueText(formData, 'slug', 80).toLowerCase(),
        description: catalogueText(formData, 'description', 500) || null,
        image_url: catalogueText(formData, 'image_url', 500) || null,
        display_order: Number(catalogueText(formData, 'display_order', 8)) || 0,
        updated_at: new Date().toISOString(),
      }
      break
    case 'fabric_categories':
    case 'style_categories':
      row = { name, description: catalogueText(formData, 'description', 500) || null }
      break
    case 'styles':
      row = {
        name,
        description: catalogueText(formData, 'description', 500) || null,
        category_id: catalogueText(formData, 'category_id', 80) || null,
        difficulty_level: catalogueText(formData, 'difficulty_level', 40) || null,
        estimated_time: Number(catalogueText(formData, 'estimated_time', 8)) || null,
      }
      break
    default:
      row = {
        bank_name: catalogueText(formData, 'bank_name', 120),
        account_holder_name: catalogueText(formData, 'account_holder_name', 120),
        account_number: catalogueText(formData, 'account_number', 80),
        account_type: catalogueText(formData, 'account_type', 80) || null,
        routing_code: catalogueText(formData, 'routing_code', 80) || null,
        additional_instructions: catalogueText(formData, 'additional_instructions', 1000) || null,
        is_active: formData.get('is_active') === 'on',
        updated_at: new Date().toISOString(),
      }
      break
  }

  const result = id
    ? table === 'store_departments'
      ? await supabase.from(table).update(row).eq('slug', id)
      : await supabase.from(table).update(row).eq('id', id)
    : await supabase.from(table).insert(row)
  if (result.error) {
    console.error(`[admin] Could not save ${table}:`, result.error.message)
    redirect(`/admin26/catalogue?error=${encodeURIComponent(result.error.message)}`)
  }
  revalidatePath('/admin26/catalogue')
  revalidatePath('/admin26/products/new')
  redirect('/admin26/catalogue?saved=1')
}

export async function deleteCatalogueEntry(formData: FormData): Promise<void> {
  await requireAdmin()
  const table = catalogueText(formData, 'table', 40)
  const id = catalogueText(formData, 'id', 80)
  if (!CATALOGUE_TABLES.has(table) || !id) redirect('/admin26/catalogue')
  const { error } =
    table === 'store_departments'
      ? await createAdminClient().from(table).delete().eq('slug', id)
      : await createAdminClient().from(table).delete().eq('id', id)
  if (error) redirect(`/admin26/catalogue?error=${encodeURIComponent(error.message)}`)
  revalidatePath('/admin26/catalogue')
  redirect('/admin26/catalogue?deleted=1')
}
