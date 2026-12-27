import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetail } from '@/components/product-detail/product-detail'
import { ProductRail } from '@/components/product/product-collection'
import { SectionHeading } from '@/components/section-heading'
import { getRelatedProducts } from '@/lib/catalog'
import { getCatalog, getCatalogProduct } from '@/lib/storefront'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getCatalogProduct(slug)
  if (!product) return { title: 'Product not found' }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} · Bint Aliyy Enterprise`,
      description: product.description,
      images: [{ url: product.colorways[0].image }],
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const [product, catalog] = await Promise.all([getCatalogProduct(slug), getCatalog()])
  if (!product) notFound()

  const related = getRelatedProducts(product, 4, catalog)

  return (
    <>
      <ProductDetail product={product} />
      <section
        aria-labelledby="related-heading"
        className="mx-auto mt-8 w-full max-w-5xl px-4 pb-6 md:mt-12 md:px-6 lg:px-8"
      >
        <SectionHeading
          id="related-heading"
          title="You may also like"
          href="/shop"
          className="md:mb-6"
        />
        <ProductRail products={related} />
      </section>
    </>
  )
}
