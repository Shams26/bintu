import Image from 'next/image'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { SectionHeading } from '@/components/section-heading'
import { getDepartmentCount } from '@/lib/catalog'
import { getCatalog, getCatalogDepartments } from '@/lib/storefront'

export async function DepartmentStrip() {
  const [departments, catalog] = await Promise.all([
    getCatalogDepartments(),
    getCatalog(),
  ])

  return (
    <Reveal className="mt-5 md:mt-10" delay={0.05}>
      <section aria-labelledby="departments-heading">
        <SectionHeading id="departments-heading" title="Department" href="/shop" />
        <div className="grid grid-cols-3 gap-1 md:grid-cols-3 md:gap-3">
          {departments.map((department) => (
            <Link
              key={department.slug}
              href={`/shop?department=${department.slug}`}
              className="group flex aspect-[1.55/1] items-center justify-center overflow-hidden rounded-lg bg-card p-0.5 shadow-sm ring-1 ring-border/50 transition hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-24 md:aspect-auto md:justify-start md:gap-3 md:rounded-2xl md:p-3"
            >
              <span className="relative size-full overflow-hidden rounded-md bg-muted ring-1 ring-border/60 md:size-14 md:shrink-0 md:rounded-full">
                <Image
                  src={department.image}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </span>
              <span className="absolute inset-x-1 bottom-1 rounded-lg bg-black/60 px-1 py-1 text-center text-white md:static md:min-w-0 md:rounded-none md:bg-transparent md:p-0 md:text-left md:text-foreground md:dark:text-foreground">
                <span className="hidden text-[0.75rem] font-semibold leading-tight md:block md:text-base">
                  {department.name}
                </span>
                <span className="hidden mt-0.5 text-[0.625rem] text-muted-foreground md:block md:text-xs">
                  {getDepartmentCount(department.slug, catalog)} items
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </Reveal>
  )
}
