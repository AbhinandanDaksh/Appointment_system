import { startTransition, useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { cancelBooking, fetchMyBookings } from '../api/bookings'
import { useAuth } from '../auth/useAuth'
import { Banner } from '../components/Banner'
import { ConfirmModal } from '../components/ConfirmModal'

function getStartDate(booking) {
  return new Date(booking.startsAt ?? booking.starts_at)
}

function getEndDate(booking) {
  return new Date(booking.endsAt ?? booking.ends_at)
}

function formatRangeLine(booking) {
  const start = getStartDate(booking)
  const end = getEndDate(booking)
  const startText = start.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const endText = end.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${startText} → ${endText}`
}

const cancelButtonClass =
  'rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-200/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-55 dark:text-slate-100 dark:hover:bg-slate-700/50'

export function MyBookingsPage() {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [bookingToCancel, setBookingToCancel] = useState(null)

  const loadList = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const list = await fetchMyBookings()
      setItems(list)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    startTransition(() => {
      void loadList()
    })
  }, [isAuthenticated, loadList])

  function closeModal() {
    if (busyId) return
    setBookingToCancel(null)
  }

  async function onConfirmCancel() {
    if (!bookingToCancel) return
    const id = bookingToCancel.id

    setSuccess('')
    setError('')
    setBusyId(id)

    try {
      await cancelBooking(id)
      setSuccess('Appointment cancelled. Slot is available again.')
      setBookingToCancel(null)
      await loadList()
    } catch (e) {
      setError(e.message)
      setBookingToCancel(null)
    } finally {
      setBusyId(null)
    }
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const isCancellingThis =
    bookingToCancel != null && busyId === bookingToCancel.id

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-md dark:border-slate-600/80 dark:bg-slate-800 dark:shadow-black/20">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        My bookings
      </h1>
      <p className="mb-4 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
        Cancel at least 2 hours before start
      </p>

      <ConfirmModal
        open={bookingToCancel != null}
        title="Cancel this appointment?"
        confirmLabel="Yes, cancel"
        cancelLabel="Keep booking"
        onCancel={closeModal}
        onConfirm={onConfirmCancel}
        busy={isCancellingThis}
      >
        {bookingToCancel && (
          <p className="m-0 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
            <strong className="text-slate-900 dark:text-slate-100">
              {formatRangeLine(bookingToCancel)}
            </strong>
            <br />
            The slot will become available for others again.
          </p>
        )}
      </ConfirmModal>

      {success && <Banner type="success">{success}</Banner>}
      {error && <Banner type="error">{error}</Banner>}

      {loading && (
        <p className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
          Loading…
        </p>
      )}

      {!loading && (
        <ul className="m-0 list-none p-0">
          {items.length === 0 && (
            <li className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
              No active bookings.
            </li>
          )}

          {items.map((booking) => {
            const start = getStartDate(booking)
            const end = getEndDate(booking)

            return (
              <li
                key={booking.id}
                className="flex items-center justify-between gap-4 border-b border-slate-200 py-3 last:border-b-0 dark:border-slate-600"
              >
                <div>
                  <strong className="text-slate-900 dark:text-slate-100">
                    {start.toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </strong>
                  <span className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
                    {' '}
                    →{' '}
                    {end.toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  className={cancelButtonClass}
                  disabled={busyId === booking.id}
                  onClick={() => setBookingToCancel(booking)}
                >
                  {busyId === booking.id ? 'Cancelling…' : 'Cancel'}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
