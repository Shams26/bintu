export type DepartmentSlug = 'fabric' | 'sewing-supplies' | 'Items' | 'ready-made'
export type Unit = 'yd' | 'pc'

export interface Colorway {
  name: string
  hex: string
  image: string
}

export interface Product {
  slug: string
  name: string
  category: DepartmentSlug
  categoryLabel: string
  description: string
  /** Unit price in NGN, stored as a whole-naira integer. */
  price: number
  compareAtPrice?: number
  unit: Unit
  unitLabel: string
  rating: number
  reviewCount: number
  favoriteCount: number
  badge?: string
  stock: number
  maxQuantity: number
  colorways: Colorway[]
  featured: boolean
  isNew?: boolean
  addedAt: string
}

export const CURRENCY = 'NGN'

export interface Department {
  slug: DepartmentSlug
  name: string
  blurb: string
  image: string
}

export const departments: Department[] = [
  {
    slug: 'fabric',
    name: 'Fabric',
    blurb: 'Velvets, crepes & linens',
    image: '/images/fabric-mill-lot.jpg',
  },
  { slug: 'Items', name: 'Islamic Items', blurb: 'Prayer mats, honey & prophetic medicines', image: '/images/sewing-supplies.jpg' },
  { slug: 'ready-made', name: 'Ready-Made Wears', blurb: 'Gowns, abayas & modest fashion', image: '/images/fabric-mill-lot.jpg' },
]

/**
 * Demonstration catalogue for the storefront preview. Once Supabase is
 * connected this list is replaced by the `products` / `fabrics` tables.
 */
export const products: Product[] = [
  {
    slug: 'worsted-suiting-mill-lot',
    name: 'Worsted Suiting — 380yd Mill Lot',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A 380-yard mill lot of worsted suiting in assorted colours — mustard, cream, olive, lilac, burgundy and charcoal. Smooth, firm and tailor-friendly: choose your yards from the lot at a price that is hard to beat.',
    price: 3370,
    compareAtPrice: 4500,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.6,
    reviewCount: 215,
    favoriteCount: 310,
    badge: 'Mill lot',
    stock: 380,
    maxQuantity: 20,
    colorways: [{ name: 'Assorted', hex: '#b98f2e', image: '/images/fabric-mill-lot.jpg' }],
    featured: true,
    addedAt: '2026-08-14',
  },
  {
    slug: 'adult-cotton-tee-blank',
    name: 'Adult Cotton Tee Blank',
    category: 'sewing-supplies',
    categoryLabel: 'Sewing Supplies',
    description:
      'A soft 180gsm combed-cotton tee ready for your own print, embroidery or embellishment. Straight-cut and true to size — a reliable blank for gifts, labels and starter collections.',
    price: 4990,
    unit: 'pc',
    unitLabel: 'per piece',
    rating: 4.5,
    reviewCount: 62,
    favoriteCount: 88,
    stock: 140,
    maxQuantity: 10,
    colorways: [{ name: 'White', hex: '#f4f3ef', image: '/images/tee-blank.jpg' }],
    featured: true,
    addedAt: '2026-10-02',
  },
  {
    slug: 'crushed-panne-velvet',
    name: 'Crushed Panne Velvet',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A plush panne velvet with a soft crushed pile that catches the light from every angle. It drapes fluidly, presses beautifully and holds deep, saturated colour — a favourite for evening abayas, occasion wear and statement sleeves.',
    price: 6590,
    compareAtPrice: 10990,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.6,
    reviewCount: 129,
    favoriteCount: 412,
    badge: 'Bestseller',
    stock: 380,
    maxQuantity: 12,
    colorways: [
      { name: 'Navy', hex: '#1f3a5f', image: '/images/fabric-navy-velvet.jpg' },
      { name: 'Plum', hex: '#5b2a4e', image: '/images/fabric-plum-velvet.jpg' },
      { name: 'Rose', hex: '#d99ca8', image: '/images/fabric-rose-velvet.jpg' },
      { name: 'Midnight', hex: '#17181b', image: '/images/fabric-midnight-velvet.jpg' },
      { name: 'Pearl', hex: '#d9ccbc', image: '/images/fabric-pearl-crepe.jpg' },
    ],
    featured: true,
    addedAt: '2026-11-02',
  },
  {
    slug: 'midnight-crushed-velvet',
    name: 'Midnight Crushed Velvet',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A dense, matte-crushed velvet in a deep midnight black. Its short pile gives a soft hand and a quiet lustre that photographs beautifully — perfect for structured jackets, skirts and layered evening pieces.',
    price: 5900,
    compareAtPrice: 8500,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.7,
    reviewCount: 86,
    favoriteCount: 190,
    stock: 240,
    maxQuantity: 10,
    colorways: [{ name: 'Midnight', hex: '#17181b', image: '/images/fabric-midnight-velvet.jpg' }],
    featured: true,
    addedAt: '2026-10-18',
  },
  {
    slug: 'pearl-crushed-crepe',
    name: 'Pearl Crushed Crepe',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A lightweight crushed crepe with a pearlescent sheen and a delicate, airy hand. Light enough for flowing kaftans and hijab-friendly sets, it drapes effortlessly without clinging.',
    price: 5500,
    compareAtPrice: 7900,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.6,
    reviewCount: 38,
    favoriteCount: 140,
    stock: 90,
    maxQuantity: 10,
    colorways: [{ name: 'Pearl', hex: '#d9ccbc', image: '/images/fabric-pearl-crepe.jpg' }],
    featured: true,
    addedAt: '2026-11-20',
  },
  {
    slug: 'taupe-stretch-twill',
    name: 'Taupe Stretch Twill',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A supple stretch twill with a fluid, gravity-defying drape. The two-way stretch makes it an easy choice for tailored abayas, wide-leg trousers and modest workwear that moves with you.',
    price: 4800,
    compareAtPrice: 6200,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.4,
    reviewCount: 54,
    favoriteCount: 98,
    stock: 160,
    maxQuantity: 12,
    colorways: [{ name: 'Taupe', hex: '#a99a8a', image: '/images/fabric-taupe-twill.jpg' }],
    featured: true,
    addedAt: '2026-09-27',
  },
  {
    slug: 'natural-canvas-linen',
    name: 'Natural Canvas Linen',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A heavyweight natural linen-canvas with a tactile basket weave and an honest, unbleached tone. It softens with every wash and holds its shape — ideal for structured outerwear, tote bags and relaxed everyday tailoring.',
    price: 7200,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.8,
    reviewCount: 41,
    favoriteCount: 76,
    badge: 'New in',
    stock: 120,
    maxQuantity: 10,
    colorways: [{ name: 'Natural', hex: '#d6cfc2', image: '/images/fabric-natural-canvas.jpg' }],
    featured: true,
    isNew: true,
    addedAt: '2026-12-06',
  },
  {
    slug: 'emerald-silk-satin',
    name: 'Emerald Silk Satin',
    category: 'fabric',
    categoryLabel: 'Fabric',
    description:
      'A liquid mulberry-blend satin in a luminous emerald. The mirror-soft face and fluid weight make it a showstopper for occasion gowns, wrap abayas and elegant lining work.',
    price: 12900,
    unit: 'yd',
    unitLabel: 'per yard',
    rating: 4.9,
    reviewCount: 24,
    favoriteCount: 64,
    badge: 'Premium',
    stock: 60,
    maxQuantity: 8,
    colorways: [{ name: 'Emerald', hex: '#1e6b4d', image: '/images/promo-silk.jpg' }],
    featured: true,
    isNew: true,
    addedAt: '2026-12-12',
  },
  {
    slug: 'tailors-essentials-kit',
    name: "Tailor's Essentials Kit",
    category: 'sewing-supplies',
    categoryLabel: 'Sewing Supplies',
    description:
      'Everything a workroom reaches for: brass tailor scissors, a 60-inch measuring tape, glass-headed pins, hand needles, a seam ripper and twelve thread spools — presented in a reusable storage box.',
    price: 8500,
    compareAtPrice: 11500,
    unit: 'pc',
    unitLabel: 'per piece',
    rating: 4.8,
    reviewCount: 33,
    favoriteCount: 54,
    badge: 'Kit',
    stock: 24,
    maxQuantity: 5,
    colorways: [{ name: 'Natural', hex: '#d9b36a', image: '/images/sewing-supplies.jpg' }],
    featured: false,
    addedAt: '2026-11-08',
  },
]

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug)
}

export function getDepartment(slug: string): Department | undefined {
  return departments.find((department) => department.slug === slug)
}

export function getDepartmentCount(slug: DepartmentSlug, source: Product[] = products): number {
  return source.filter((product) => product.category === slug).length
}

export function getCover(product: Product): Colorway {
  return product.colorways[0]
}

export function getRelatedProducts(
  product: Product,
  limit = 4,
  source: Product[] = products,
): Product[] {
  const sameCategory = source.filter(
    (item) => item.slug !== product.slug && item.category === product.category,
  )
  const others = source.filter(
    (item) => item.slug !== product.slug && item.category !== product.category,
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export function searchProducts(query: string, source: Product[] = products): Product[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const terms = needle.split(/\s+/)
  return source.filter((product) => {
    const haystack = [
      product.name,
      product.description,
      product.categoryLabel,
      ...product.colorways.map((colorway) => colorway.name),
    ]
      .join(' ')
      .toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
}

export type ShopSort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

export const shopSortOptions: { value: ShopSort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
]

export function parseShopSort(value: string | undefined): ShopSort {
  return shopSortOptions.some((option) => option.value === value)
    ? (value as ShopSort)
    : 'featured'
}

export function parseDepartment(value: string | undefined): DepartmentSlug | 'all' {
  return value === 'fabric' || value === 'sewing-supplies' || value === 'Items' || value === 'ready-made'
    ? value
    : 'all'
}

export function listProducts({
  department = 'all',
  sort = 'featured',
  source = products,
}: {
  department?: DepartmentSlug | 'all'
  sort?: ShopSort
  source?: Product[]
} = {}): Product[] {
  const filtered =
    department === 'all'
      ? [...source]
      : source.filter((product) => product.category === department)

  switch (sort) {
    case 'price-asc':
      return filtered.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return filtered.sort((a, b) => b.price - a.price)
    case 'rating':
      return filtered.sort((a, b) => b.rating - a.rating)
    case 'newest':
      return filtered.sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    default:
      return filtered.sort((a, b) =>
        Number(b.featured) - Number(a.featured) ||
        Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) ||
        b.addedAt.localeCompare(a.addedAt),
      )
  }
}

export function getFeaturedProducts(limit = 8, source: Product[] = products): Product[] {
  return listProducts({ sort: 'featured', source }).slice(0, limit)
}
