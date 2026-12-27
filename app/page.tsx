import { DepartmentStrip } from '@/components/home/department-strip'
import { PromoBanner } from '@/components/home/promo-banner'
import { TailoringPromo } from '@/components/home/tailoring-promo'
import { Reveal } from '@/components/motion/reveal'
import { ProductRail } from '@/components/product/product-collection'
import { SectionHeading } from '@/components/section-heading'
import { getFeaturedProducts } from '@/lib/catalog'
import { getCatalog } from '@/lib/storefront'

export default async function HomePage() {
  const catalog = await getCatalog()
  const featured = getFeaturedProducts(8, catalog)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-2 pt-1 md:px-6 md:pt-5 lg:px-8">
      <h1 className="sr-only">
        Bint Aliyy Enterprise — premium fabrics, sewing supplies and custom
        modest fashion in Ilorin, Nigeria
      </h1>
      <PromoBanner />
      <DepartmentStrip />

      <Reveal className="mt-5 md:mt-10" delay={0.05}>
        <section aria-labelledby="for-you-heading">
          <SectionHeading id="for-you-heading" title="For You" href="/shop" />
          <ProductRail products={featured} />
        </section>
      </Reveal>

      <TailoringPromo />
    </div>
  )
}
