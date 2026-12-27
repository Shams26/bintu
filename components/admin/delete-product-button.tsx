'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteProduct } from '@/lib/actions/admin-store'

export function DeleteProductButton({ slug, name }: { slug: string; name: string }) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="admin-btn admin-btn-ghost admin-btn-sm"
        style={{ color: '#ffb4a2' }}
      >
        <Trash2 className="size-3.5" aria-hidden />
        Delete
      </button>
    )
  }

  return (
    <div className="admin-surface p-3" role="group" aria-label={`Confirm deleting ${name}`}>
      <p className="text-xs leading-relaxed text-[var(--admin-muted)]">
        Delete <span className="font-semibold text-[var(--admin-text)]">{name}</span>? Past orders
        keep their own copy of the item.
      </p>
      <form action={deleteProduct} className="mt-2.5 flex flex-wrap items-center gap-2">
        <input type="hidden" name="slug" value={slug} />
        <button
          type="submit"
          className="admin-btn admin-btn-sm"
          style={{ backgroundImage: 'linear-gradient(135deg,#f0603f,#b8421d)' }}
        >
          Yes, delete
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="admin-btn admin-btn-ghost admin-btn-sm"
        >
          Keep it
        </button>
      </form>
    </div>
  )
}
