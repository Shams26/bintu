import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'

export const ORDER_STATUSES = ['pending', 'confirmed', 'packed', 'delivered', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const REQUEST_STATUSES = ['new', 'contacted', 'quoted', 'closed'] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const REQUEST_KINDS = ['tailoring', 'custom', 'question'] as const
export type RequestKind = (typeof REQUEST_KINDS)[number]

export interface AdminOrderItem {
  id: string
  productName: string
  productSlug: string
  colorway: string
  unitLabel: string
  unitPrice: number
  quantity: number
  lineTotal: number
  image: string | null
}

export interface AdminOrder {
  id: string
  reference: string
  customerName: string
  customerPhone: string
  deliveryAddress: string
  deliveryNote: string | null
  subtotal: number
  discount: number
  total: number
  status: OrderStatus
  createdAt: string
  items: AdminOrderItem[]
}

export interface AdminRequest {
  id: string
  kind: RequestKind
  customerName: string
  customerPhone: string
  style: string | null
  fabric: string | null
  measurements: string | null
  notes: string | null
  status: RequestStatus
  createdAt: string
}

export interface ProductFormOptions {
  departments: { slug: string; name: string }[]
  categories: { slug: string; name: string }[]
  colors: { name: string; hex: string; image: string }[]
}

export const getProductFormOptions = cache(async (): Promise<ProductFormOptions> => {
  const fallback: ProductFormOptions = {
    departments: [
      { slug: 'fabric', name: 'Fabric' },
      { slug: 'ready-made', name: 'Ready-made wares' },
    ],
    categories: [
      { slug: 'ready-made-dresses', name: 'Ready-Made Dresses' },
      { slug: 'custom-tailoring', name: 'Custom Tailoring' },
      { slug: 'fabrics-materials', name: 'Fabrics & Materials' },
      { slug: 'islamic-products', name: 'Islamic Products' },
      { slug: 'scarves-hijabs', name: 'Scarves & Hijabs' },
    ],
    colors: [
      { name: 'Black', hex: '#000000', image: '/images/fabric-midnight-velvet.jpg' },
      { name: 'White', hex: '#FFFFFF', image: '/images/tee-blank.jpg' },
      { name: 'Navy', hex: '#000080', image: '/images/fabric-navy-velvet.jpg' },
      { name: 'Charcoal', hex: '#36454F', image: '/images/fabric-mill-lot.jpg' },
      { name: 'Multi-color', hex: '#FFB6C1', image: '/images/fabric-rose-velvet.jpg' },
    ],
  }

  try {
    const supabase = createAdminClient()
    const [{ data: departments }, { data: categories }, { data: colors }, { data: colorImages }] = await Promise.all([
      supabase.from('store_departments').select('slug,name').order('display_order'),
      supabase.from('product_categories').select('slug,name').order('display_order'),
      supabase.from('fabric_colors').select('color_name,color_hex,fabric_id').order('color_name'),
      supabase.from('fabric_images').select('fabric_id,image_url,display_order').order('display_order'),
    ])
    const imageByFabric = new Map<string, string>()
    for (const image of colorImages ?? []) if (!imageByFabric.has(image.fabric_id)) imageByFabric.set(image.fabric_id, image.image_url)

    return {
      departments: departments?.length ? departments : fallback.departments,
      categories: categories ?? [],
      colors: Array.from(
        new Map(
          (colors ?? []).map((color) => [
            color.color_name,
            { name: color.color_name, hex: color.color_hex, image: imageByFabric.get(color.fabric_id) ?? '/images/fabric-mill-lot.jpg' },
          ]),
        ).values(),
      ),
    }
  } catch (error) {
    console.error('[admin] Could not load product form options:', error)
    return fallback
  }
})

export interface CatalogueAdminData {
  departments: Record<string, unknown>[]
  productCategories: Record<string, unknown>[]
  fabricCategories: Record<string, unknown>[]
  styleCategories: Record<string, unknown>[]
  styles: Record<string, unknown>[]
  paymentInstructions: Record<string, unknown>[]
}

export const getCatalogueAdminData = cache(async (): Promise<CatalogueAdminData> => {
  const empty: CatalogueAdminData = {
    departments: [],
    productCategories: [
      { slug: 'ready-made-dresses', name: 'Ready-Made Dresses', description: 'Elegant ready-made Islamic dresses' },
      { slug: 'custom-tailoring', name: 'Custom Tailoring', description: 'Bespoke tailored Islamic dresses' },
      { slug: 'fabrics-materials', name: 'Fabrics & Materials', description: 'Premium fabrics and materials' },
      { slug: 'islamic-products', name: 'Islamic Products', description: 'Accessories and Islamic products' },
      { slug: 'scarves-hijabs', name: 'Scarves & Hijabs', description: 'Premium hijabs and headscarves' },
    ],
    fabricCategories: [],
    styleCategories: [
      { id: 'local-abayas', name: 'Abayas', description: 'Traditional and modern abayas' },
      { id: 'local-jalabiyas', name: 'Jalabiyas', description: 'Elegant jalabiyas' },
      { id: 'local-sets', name: 'Coordinated Sets', description: 'Matching pieces for coordinated looks' },
      { id: 'local-occasion', name: 'Occasion Wear', description: 'Special occasion garments' },
    ],
    styles: [],
    paymentInstructions: [],
  }
  try {
    const supabase = createAdminClient()
    const [departments, productCategories, fabricCategories, styleCategories, styles, paymentInstructions] =
      await Promise.all([
        supabase.from('store_departments').select('*').order('display_order'),
        supabase.from('product_categories').select('*').order('display_order'),
        supabase.from('fabric_categories').select('*').order('name'),
        supabase.from('style_categories').select('*').order('name'),
        supabase.from('styles').select('*').order('name'),
        supabase.from('payment_instructions').select('*').order('created_at', { ascending: false }),
      ])
    return {
      departments: departments.data ?? [],
      productCategories: productCategories.data ?? [],
      fabricCategories: fabricCategories.data ?? [],
      styleCategories: styleCategories.data ?? [],
      styles: styles.data ?? [],
      paymentInstructions: paymentInstructions.data ?? [],
    }
  } catch (error) {
    console.error('[admin] Could not load catalogue setup:', error)
    return empty
  }
})

interface OrderRow {
  id: string
  reference: string
  customer_name: string
  customer_phone: string
  delivery_address: string
  delivery_note: string | null
  subtotal: number
  discount: number
  total: number
  status: OrderStatus
  created_at: string
  store_order_items: {
    id: string
    product_slug: string
    product_name: string
    colorway: string
    unit_label: string
    unit_price: number
    quantity: number
    line_total: number
  }[]
}

interface RequestRow {
  id: string
  kind: RequestKind
  customer_name: string
  customer_phone: string
  style: string | null
  fabric: string | null
  measurements: string | null
  notes: string | null
  status: RequestStatus
  created_at: string
}

function mapOrder(row: OrderRow): AdminOrder {
  return {
    id: row.id,
    reference: row.reference,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deliveryAddress: row.delivery_address,
    deliveryNote: row.delivery_note,
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
    items: (row.store_order_items ?? []).map((item) => ({
      id: item.id,
      productName: item.product_name,
      productSlug: item.product_slug,
      colorway: item.colorway,
      unitLabel: item.unit_label,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
      image: null,
    })),
  }
}

function mapRequest(row: RequestRow): AdminRequest {
  return {
    id: row.id,
    kind: row.kind,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    style: row.style,
    fabric: row.fabric,
    measurements: row.measurements,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
  }
}

export const listAdminOrders = cache(async (): Promise<AdminOrder[]> => {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('store_orders')
      .select(
        'id,reference,customer_name,customer_phone,delivery_address,delivery_note,subtotal,discount,total,status,created_at,store_order_items(id,product_slug,product_name,colorway,unit_label,unit_price,quantity,line_total)',
      )
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) throw error
    const orders = ((data ?? []) as unknown as OrderRow[]).map(mapOrder)
    const slugs = Array.from(new Set(orders.flatMap((order) => order.items.map((item) => item.productSlug))))
    if (slugs.length === 0) return orders
    const { data: products } = await supabase
      .from('store_products')
      .select('slug,store_product_colorways(name,image_url,display_order)')
      .in('slug', slugs)
    const imageByProduct = new Map<string, { name: string; image: string }[]>()
    for (const product of products ?? []) {
      imageByProduct.set(
        product.slug,
        (product.store_product_colorways ?? [])
          .sort((a, b) => a.display_order - b.display_order)
          .map((colorway) => ({ name: colorway.name, image: colorway.image_url })),
      )
    }
    return orders.map((order) => ({
      ...order,
      items: order.items.map((item) => {
        const images = imageByProduct.get(item.productSlug) ?? []
        return { ...item, image: images.find((image) => image.name === item.colorway)?.image ?? images[0]?.image ?? null }
      }),
    }))
  } catch (error) {
    console.error('[admin] Could not load orders:', error)
    return []
  }
})

export const listAdminRequests = cache(async (): Promise<AdminRequest[]> => {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('store_requests')
      .select('id,kind,customer_name,customer_phone,style,fabric,measurements,notes,status,created_at')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) throw error
    return ((data ?? []) as unknown as RequestRow[]).map(mapRequest)
  } catch (error) {
    console.error('[admin] Could not load requests:', error)
    return []
  }
})
