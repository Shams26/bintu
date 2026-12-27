import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { PageHeading } from '@/components/admin/admin-ui'
import { DeleteProductButton } from '@/components/admin/delete-product-button'
import { ProductForm } from '@/components/admin/product-form'
import { getCatalogProduct } from '@/lib/storefront'
import { getProductFormOptions } from '@/lib/admin/queries'

interface EditProductPageProps {
  params: Promise<{ slug: string }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { slug } = await params
  const product = await getCatalogProduct(slug)
  if (!product) notFound()
  const options = await getProductFormOptions()

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Catalogue"
        title="Edit product"
        description={product.slug}
        action={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="admin-btn admin-btn-ghost admin-btn-sm"
            >
              <ExternalLink className="size-3.5" aria-hidden />
              View live
            </Link>
            <DeleteProductButton slug={product.slug} name={product.name} />
          </div>
        }
      />
      <ProductForm mode="edit" product={product} options={options} />
    </div>
  )
}
