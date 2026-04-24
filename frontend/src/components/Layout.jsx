import { useCallback, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ConfirmModal } from './ConfirmModal'

const linkCls = ({ isActive }) =>
  [
    'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-blue-600/15 font-semibold text-blue-700 dark:bg-sky-400/20 dark:text-sky-300'
      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700/50 dark:hover:text-slate-100',
  ].join(' ')

const btnGhost =
  'rounded-lg border border-transparent bg-transparent px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-200/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:text-slate-100 dark:hover:bg-slate-700/50'

export function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth()
  const [logoutOpen, setLogoutOpen] = useState(false)

  const closeLogout = useCallback(() => {
    setLogoutOpen(false)
  }, [])

  function confirmLogout() {
    logout()
    setLogoutOpen(false)
  }

  return (
    <div className="mx-auto max-w-[920px] px-5 pb-14">
      <ConfirmModal
        open={logoutOpen}
        title="Log out?"
        confirmLabel="Yes, log out"
        cancelLabel="Stay signed in"
        onCancel={closeLogout}
        onConfirm={confirmLogout}
        busy={false}
      >
        <p className="m-0 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
          You will need to sign in again to book or view your appointments.
        </p>
      </ConfirmModal>

      <header className="sticky top-0 z-50 -mx-5 mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/85 bg-white/70 px-5 py-4 backdrop-blur-md dark:border-slate-700/85 dark:bg-slate-900/70">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 no-underline dark:text-slate-50"
        >
          <span
            className="size-2 rounded-full bg-gradient-to-br from-blue-600 to-emerald-600 shadow-[0_0_0_3px_rgba(37,99,235,0.18)] dark:shadow-[0_0_0_3px_rgba(96,165,250,0.25)]"
            aria-hidden
          />
          Smart Appointments
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkCls}>
            Slots
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={linkCls}>
              My bookings
            </NavLink>
          )}
          {!isAuthenticated ? (
            <>
              <NavLink to="/login" className={linkCls}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkCls}>
                Register
              </NavLink>
            </>
          ) : (
            <>
              <span className="max-w-[200px] truncate rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
                {user.email}
              </span>
              <button
                type="button"
                className={btnGhost}
                onClick={() => setLogoutOpen(true)}
              >
                Log out
              </button>
            </>
          )}
        </nav>
      </header>
      <main className="text-left">{children}</main>
    </div>
  )
}
