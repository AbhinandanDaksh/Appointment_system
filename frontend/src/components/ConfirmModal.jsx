import { useEffect } from 'react'

const btnGhost =
  'rounded-lg border border-transparent bg-transparent px-4 py-2 text-sm font-medium text-slate-800 shadow-none transition hover:bg-slate-200/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-55 dark:text-slate-100 dark:hover:bg-slate-700/50'

const btnPrimary =
  'rounded-lg border border-blue-800 bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:border-blue-900 hover:bg-blue-800 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-55 dark:border-sky-400/50 dark:bg-sky-500 dark:text-slate-900 dark:hover:bg-sky-400'

export function ConfirmModal({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  busy = false,
}) {
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm dark:bg-black/55"
      role="presentation"
      onClick={busy ? undefined : onCancel}
    >
      <div
        className="w-full max-w-[400px] rounded-xl border border-slate-200/90 bg-white p-5 shadow-xl dark:border-slate-600/80 dark:bg-slate-800"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="confirm-modal-title"
          className="mb-3 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {title}
        </h2>
        <div className="mb-5 text-[0.95rem] text-slate-600 dark:text-slate-400">
          {children}
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className={btnGhost}
            onClick={onCancel}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={btnPrimary}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
