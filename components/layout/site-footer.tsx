import Image from 'next/image'
import Link from 'next/link'

const shopLinks = [
  { href: '/shop', label: 'All products' },
  { href: '/shop?department=fabric', label: 'Fabric' },
  { href: '/bag', label: 'Shopping Bag' },
]

const helpLinks = [
  { href: '/tailoring', label: 'Custom tailoring' },
  { href: '/search', label: 'Search the catalogue' },
  { href: '/shop?sort=newest', label: 'New arrivals' },
]

export function SiteFooter() {
  return (
    <footer className="hidden border-t border-border/70 md:block">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-[1.5fr_1fr_1fr] gap-8 px-6 py-10 lg:px-8">
        <div>
          <Image
            src="/logo.png"
            alt="Bintu'Aliyy Wears — Your Modesty, Your Elegance"
            width={1024}
            height={1024}
            sizes="104px"
            className="size-20 rounded-2xl shadow-sm ring-1 ring-border/60"
          />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Premium fabrics, sewing supplies and custom-made modest fashion,
            cut to the yard and delivered across Nigeria.
          </p>
        </div>
        <nav aria-label="Footer shop">
          <p className="text-sm font-semibold">Shop</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <nav aria-label="Footer more">
            <p className="text-sm font-semibold">Discover</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
              {helpLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Preview build: catalogue items are demonstration data. Customer
            accounts and bank-transfer payments arrive with the Supabase launch.
          </p>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © 2026 Bint Aliyy Enterprise · Ilorin, Nigeria · Prices in NGN
      </div>
    </footer>
  )
}
