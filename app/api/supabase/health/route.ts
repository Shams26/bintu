import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()

  const [products, fabrics, styles] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('fabrics').select('id', { count: 'exact', head: true }),
    supabase.from('styles').select('id', { count: 'exact', head: true }),
  ])

  const probes = { products, fabrics, styles }
  const errors = Object.entries(probes)
    .filter(([, result]) => result.error)
    .map(([table, result]) => ({ table, message: result.error?.message }))

  if (errors.length > 0) {
    return NextResponse.json({ connected: false, errors }, { status: 503 })
  }

  return NextResponse.json({
    connected: true,
    counts: {
      products: products.count ?? 0,
      fabrics: fabrics.count ?? 0,
      styles: styles.count ?? 0,
    },
  })
}
