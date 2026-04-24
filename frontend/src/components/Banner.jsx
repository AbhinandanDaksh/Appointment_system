const typeClass = {
  error:
    'border border-red-300/50 bg-red-500/10 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300',
  success:
    'border border-emerald-300/50 bg-emerald-500/10 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
}

export function Banner({ type, children }) {
  if (!children) return null
  return (
    <div
      className={`mb-4 flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-sm ${typeClass[type] ?? typeClass.error}`}
      role="status"
    >
      {children}
    </div>
  )
}
