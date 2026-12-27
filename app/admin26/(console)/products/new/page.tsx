import { PageHeading } from '@/components/admin/admin-ui'
import { ProductForm } from '@/components/admin/product-form'
import { getProductFormOptions } from '@/lib/admin/queries'

export default async function NewProductPage() {
  const options = await getProductFormOptions()
  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Catalogue"
        title="Add a product"
        description="New fabrics and supplies appear on the storefront the moment you save."
      />
      <ProductForm mode="create" options={options} />
    </div>
  )
}
