import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import {
  departments as bundledDepartments,
  products as bundledProducts,
  type Colorway,
  type Department,
  type DepartmentSlug,
  type Product,
  type Unit,
} from '@/lib/catalog'

interface ColorwayRow {
  name: string
  hex: string
  image_url: string
  display_order: number
}

interface ProductRow {
  slug: string
  name: string
  department_slug: string
  category_label: string
  description: string
  price: number
  compare_at_price: number | null
  unit: string
  unit_label: string
  rating: number | string
  review_count: number
  favorite_count: number
  badge: string | null
  stock: number
  max_quantity: number
  featured: boolean
  is_new: boolean
  added_at: string
  store_product_colorways: ColorwayRow[] | null
}

const FALLBACK_COLORWAY: Record<DepartmentSlug, Colorway> = {
  fabric: { name: 'Classic', hex: '#6a1b8e', image: '/images/fabric-mill-lot.jpg' },
  'sewing-supplies': { name: 'Natural', hex: '#d9b36a', image: '/images/sewing-supplies.jpg' },
  Items: { name: 'Classic', hex: '#6a1b8e', image: '/images/sewing-supplies.jpg' },
  'ready-made': { name: 'Classic', hex: '#6a1b8e', image: '/images/fabric-mill-lot.jpg' },
}

const visibleBundledProducts = bundledProducts.filter(
  (product) => product.category !== 'sewing-supplies',
)

function toDepartmentSlug(value: string): DepartmentSlug {
  return value === 'sewing-supplies' || value === 'Items' || value === 'ready-made' ? value : 'fabric'
}

function toUnit(value: string): Unit {
  return value === 'pc' ? 'pc' : 'yd'
}

function mapProduct(row: ProductRow): Product {
  const category = toDepartmentSlug(row.department_slug)
  const colorways = (row.store_product_colorways ?? [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .filter((colorway) => colorway.name && colorway.image_url)
    .map((colorway) => ({
      name: colorway.name,
      hex: colorway.hex,
      image: colorway.image_url,
    }))

  return {
    slug: row.slug,
    name: row.name,
    category,
    categoryLabel:
      row.category_label || (category === 'sewing-supplies' ? 'Sewing Supplies' : 'Fabric'),
    description: row.description ?? '',
    price: row.price,
    compareAtPrice: row.compare_at_price ?? undefined,
    unit: toUnit(row.unit),
    unitLabel: row.unit_label,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    favoriteCount: row.favorite_count,
    badge: row.badge ?? undefined,
    stock: row.stock,
    maxQuantity: row.max_quantity,
    colorways: colorways.length > 0 ? colorways : [FALLBACK_COLORWAY[category]],
    featured: row.featured,
    isNew: row.is_new || undefined,
    addedAt: row.added_at,
  }
}

async function readProducts(): Promise<Product[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return visibleBundledProducts
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('store_products')
      .select(
        'slug,name,department_slug,category_label,description,price,compare_at_price,unit,unit_label,rating,review_count,favorite_count,badge,stock,max_quantity,featured,is_new,added_at,store_product_colorways(name,hex,image_url,display_order)',
      )
      .order('created_at', { ascending: true })
      .order('display_order', { referencedTable: 'store_product_colorways', ascending: true })

    if (error) throw error
    if (!data || data.length === 0) return visibleBundledProducts
    return (data as unknown as ProductRow[])
      .filter((row) => row.department_slug !== 'sewing-supplies')
      .map(mapProduct)
  } catch (error) {
    console.error('[storefront] Falling back to the bundled catalogue:', error)
    return visibleBundledProducts
  }
}

async function readDepartments(): Promise<Department[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return bundledDepartments
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('store_departments')
      .select('slug,name,blurb,image_url,display_order')
      .order('display_order', { ascending: true })

    if (error) throw error
    if (!data || data.length === 0) return bundledDepartments
    return data.filter((row) => row.slug !== 'sewing-supplies').map((row) => ({
      slug: toDepartmentSlug(row.slug),
      name: row.name,
      blurb: row.blurb,
      image: row.image_url || '/images/fabric-mill-lot.jpg',
    }))
  } catch (error) {
    console.error('[storefront] Falling back to bundled departments:', error)
    return bundledDepartments
  }
}

/** Deduped per request, so a page that needs the catalogue several times reads it once. */
export const getCatalog = cache(readProducts)
export const getCatalogDepartments = cache(readDepartments)

export async function getCatalogProduct(slug: string): Promise<Product | null> {
  const catalog = await getCatalog()
  return catalog.find((product) => product.slug === slug) ?? null
}
