import { createClient } from '@supabase/supabase-js'
import { departments, products } from '../lib/catalog.ts'

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required to seed.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

function fail(label, error) {
  if (error) {
    console.error(`${label} failed:`, error.message)
    process.exit(1)
  }
}

async function seed() {
  fail(
    'departments',
    (
      await supabase.from('store_departments').upsert(
        departments.map((department, index) => ({
          slug: department.slug,
          name: department.name,
          blurb: department.blurb,
          image_url: department.image,
          display_order: index,
        })),
        { onConflict: 'slug' },
      )
    ).error,
  )

  for (const product of products) {
    const row = {
      slug: product.slug,
      name: product.name,
      department_slug: product.category,
      category_label: product.categoryLabel,
      description: product.description,
      price: product.price,
      compare_at_price: product.compareAtPrice ?? null,
      unit: product.unit,
      unit_label: product.unitLabel,
      rating: product.rating,
      review_count: product.reviewCount,
      favorite_count: product.favoriteCount,
      badge: product.badge ?? null,
      stock: product.stock,
      max_quantity: product.maxQuantity,
      featured: product.featured,
      is_new: Boolean(product.isNew),
      added_at: product.addedAt,
    }

    const { data: saved, error } = await supabase
      .from('store_products')
      .upsert(row, { onConflict: 'slug' })
      .select('id')
      .single()
    fail(`product ${product.slug}`, error)

    fail(
      `colorways ${product.slug}`,
      (await supabase.from('store_product_colorways').delete().eq('product_id', saved.id)).error,
    )

    fail(
      `colorways ${product.slug}`,
      (
        await supabase.from('store_product_colorways').insert(
          product.colorways.map((colorway, index) => ({
            product_id: saved.id,
            name: colorway.name,
            hex: colorway.hex,
            image_url: colorway.image,
            display_order: index,
          })),
        )
      ).error,
    )
  }

  console.log(`Seeded ${departments.length} departments and ${products.length} products.`)
  console.log('Admin passcodes are managed separately with the set-passcode script.')
}

seed()
