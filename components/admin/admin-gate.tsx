'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { LockKeyhole, X } from 'lucide-react'
import { PasscodeForm } from './passcode-form'

interface AdminGateValue {
  isOpen: boolean
  openUnlock: () => void
  closeUnlock: () => void
}

const AdminGateContext = createContext<AdminGateValue | null>(null)

export function useAdminUnlock(): AdminGateValue {
  const context = useContext(AdminGateContext)
  if (!context) {
    throw new Error('useAdminUnlock must be used inside AdminGateProvider')
  }
  return context
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function AdminGateProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  const openUnlock = useCallback(() => setIsOpen(true), [])
  const closeUnlock = useCallback(() => setIsOpen(false), [])

  // Close on Escape, keep focus inside the dialog, and freeze the page behind it.
  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeUnlock()
        return
      }
      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, closeUnlock])

  const value = useMemo<AdminGateValue>(
    () => ({ isOpen, openUnlock, closeUnlock }),
    [isOpen, openUnlock, closeUnlock],
  )

  return (
    <AdminGateContext.Provider value={value}>
      {children}

      {isOpen ? (
        <div className="fixed inset-0 z-[95] flex items-end justify-center p-3 sm:items-center sm:p-6">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close admin passcode prompt"
            onClick={closeUnlock}
            className="absolute inset-0 cursor-default bg-[#06030a]/80 backdrop-blur-md animate-in fade-in-0 duration-200"
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className="admin-shell admin-surface relative w-full max-w-sm animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4 rounded-[1.75rem] px-5 pb-6 pt-7 duration-200 sm:slide-in-from-bottom-0"
          >
            <button
              type="button"
              onClick={closeUnlock}
              aria-label="Close admin passcode prompt"
              className="absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-full border border-[var(--admin-line)] text-[var(--admin-muted)] transition hover:border-[var(--admin-line-strong)] hover:text-[var(--admin-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]"
            >
              <X className="size-4" aria-hidden />
            </button>

            <div className="flex flex-col items-center px-1 text-center">
              <span className="grid size-12 place-items-center rounded-2xl border border-[var(--admin-line-strong)] bg-[linear-gradient(140deg,rgba(168,85,247,0.35),rgba(106,27,142,0.15))] text-[var(--admin-brand)] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <LockKeyhole className="size-5" aria-hidden />
              </span>
              <p className="admin-kicker mt-4">Staff access</p>
              <h2
                id={titleId}
                className="mt-1.5 font-serif text-[1.75rem] leading-none text-[var(--admin-text)]"
              >
                Admin console
              </h2>
              <p
                id={descriptionId}
                className="mt-2 max-w-[16rem] text-pretty text-[0.8125rem] leading-relaxed text-[var(--admin-muted)]"
              >
                Enter the six-character admin passcode to open the store control room.
              </p>
            </div>

            <div className="mt-5">
              <PasscodeForm autoFocus onUnlocked={closeUnlock} />
            </div>

            <p className="mt-4 text-center text-[0.6875rem] leading-relaxed text-[var(--admin-muted)]">
              Three-second hold on Home opens this prompt. Passcodes are managed in the
              database.
            </p>
          </div>
        </div>
      ) : null}
    </AdminGateContext.Provider>
  )
}
