'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '@/lib/catalog'
import {
  buildLine,
  computeBagTotals,
  type BagLine,
  type BagTotals,
} from '@/lib/bag'

const STORAGE_KEY = 'bint-aliyy:bag:v1'

interface BagState {
  bag: BagLine[]
  saved: BagLine[]
}

interface CartContextValue extends BagState {
  hydrated: boolean
  itemCount: number
  totals: BagTotals
  addToBag: (product: Product, colorwayName: string, quantity?: number) => void
  updateQuantity: (id: string, quantity: number) => void
  removeFromBag: (id: string) => void
  clearBag: () => void
  saveForLater: (id: string) => void
  moveToBag: (id: string) => void
  removeSaved: (id: string) => void
  toggleSaved: (product: Product, colorwayName?: string) => void
  isSaved: (slug: string) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)

/** Rebuilds stored lines from catalogue data so prices and limits stay server-authoritative. */
function sanitizeLines(value: unknown, catalogue: Map<string, Product>): BagLine[] {
  if (!Array.isArray(value)) return []
  const lines: BagLine[] = []

  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue
    const record = raw as Record<string, unknown>
    const product = catalogue.get(typeof record.slug === 'string' ? record.slug : '')
    if (!product) continue
    const colorwayName =
      typeof record.colorway === 'string' ? record.colorway : product.colorways[0].name
    const quantity = typeof record.quantity === 'number' ? record.quantity : 1
    const line = buildLine(product, colorwayName, quantity)
    if (!line) continue

    const existing = lines.find((item) => item.id === line.id)
    if (existing) {
      existing.quantity = Math.min(
        existing.maxQuantity,
        existing.quantity + line.quantity,
      )
    } else {
      lines.push(line)
    }
  }

  return lines
}

function mergeLine(lines: BagLine[], incoming: BagLine): BagLine[] {
  const existing = lines.find((line) => line.id === incoming.id)
  if (!existing) return [...lines, incoming]
  return lines.map((line) =>
    line.id === incoming.id
      ? {
          ...line,
          quantity: Math.min(line.maxQuantity, line.quantity + incoming.quantity),
        }
      : line,
  )
}

export function CartProvider({
  catalogue,
  children,
}: {
  catalogue: Product[]
  children: ReactNode
}) {
  const [state, setState] = useState<BagState>({ bag: [], saved: [] })
  const [hydrated, setHydrated] = useState(false)

  const catalogueBySlug = useMemo(
    () => new Map(catalogue.map((product) => [product.slug, product])),
    [catalogue],
  )

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as Record<string, unknown>
        setState({
          bag: sanitizeLines(parsed.bag, catalogueBySlug),
          saved: sanitizeLines(parsed.saved, catalogueBySlug),
        })
      }
    } catch {
      // Malformed or unavailable storage simply starts an empty guest bag.
    }
    setHydrated(true)
  }, [catalogueBySlug])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can be full or blocked (private mode); the bag still works in memory.
    }
  }, [state, hydrated])

  const addToBag = useCallback(
    (product: Product, colorwayName: string, quantity = 1) => {
      const line = buildLine(product, colorwayName, quantity)
      if (!line) return
      setState((prev) => ({
        bag: mergeLine(prev.bag, line),
        saved: prev.saved.filter((item) => item.id !== line.id),
      }))
    },
    [],
  )

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (!Number.isFinite(quantity)) return
    setState((prev) => ({
      ...prev,
      bag: prev.bag.map((line) =>
        line.id === id
          ? {
              ...line,
              quantity: Math.min(
                line.maxQuantity,
                Math.max(1, Math.round(quantity)),
              ),
            }
          : line,
      ),
    }))
  }, [])

  const removeFromBag = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bag: prev.bag.filter((line) => line.id !== id) }))
  }, [])

  const clearBag = useCallback(() => {
    setState((prev) => ({ ...prev, bag: [] }))
  }, [])

  const saveForLater = useCallback((id: string) => {
    setState((prev) => {
      const line = prev.bag.find((item) => item.id === id)
      if (!line) return prev
      const saved = prev.saved.some((item) => item.id === id)
        ? prev.saved
        : [...prev.saved, { ...line, quantity: 1 }]
      return { bag: prev.bag.filter((item) => item.id !== id), saved }
    })
  }, [])

  const moveToBag = useCallback((id: string) => {
    setState((prev) => {
      const line = prev.saved.find((item) => item.id === id)
      if (!line) return prev
      return {
        bag: mergeLine(prev.bag, { ...line, quantity: 1 }),
        saved: prev.saved.filter((item) => item.id !== id),
      }
    })
  }, [])

  const removeSaved = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      saved: prev.saved.filter((line) => line.id !== id),
    }))
  }, [])

  const toggleSaved = useCallback((product: Product, colorwayName?: string) => {
    setState((prev) => {
      if (prev.saved.some((line) => line.slug === product.slug)) {
        return {
          ...prev,
          saved: prev.saved.filter((line) => line.slug !== product.slug),
        }
      }
      const line = buildLine(
        product,
        colorwayName ?? product.colorways[0].name,
        1,
      )
      if (!line) return prev
      return { ...prev, saved: [...prev.saved, line] }
    })
  }, [])

  const isSaved = useCallback(
    (slug: string) => state.saved.some((line) => line.slug === slug),
    [state.saved],
  )

  const totals = useMemo(() => computeBagTotals(state.bag), [state.bag])

  const value = useMemo<CartContextValue>(
    () => ({
      bag: state.bag,
      saved: state.saved,
      hydrated,
      itemCount: totals.itemCount,
      totals,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      saveForLater,
      moveToBag,
      removeSaved,
      toggleSaved,
      isSaved,
    }),
    [
      state.bag,
      state.saved,
      hydrated,
      totals,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      saveForLater,
      moveToBag,
      removeSaved,
      toggleSaved,
      isSaved,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used inside a CartProvider')
  }
  return context
}
