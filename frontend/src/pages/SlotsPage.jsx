import { startTransition, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchSlots } from '../api/slots'
import { bookSlot } from '../api/bookings'
import { useAuth } from '../auth/useAuth'
import { Banner } from '../components/Banner'
import { ConfirmModal } from '../components/ConfirmModal'


function isSlotInPast(startsAt) {
  return new Date(startsAt) <= new Date()
}


function formatSlotRange(startsAt, endsAt) {
  const start = new Date(startsAt)
  const end = new Date(endsAt)
  return {
    date: start.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
    time: `${start.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} – ${end.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`,
  }
}


function badgeClassForStatus(status, isPast) {
  if (isPast) {
    return 'bg-red-500/15 text-red-700 dark:bg-red-500/20 dark:text-red-300'
  }
  if (status === 'available') {
    return 'bg-emerald-500/18 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
  }
  return 'bg-slate-500/12 text-slate-800 dark:bg-slate-500/20 dark:text-slate-200'
}

const ghostButtonClass =
  'rounded-lg border border-transparent bg-transparent px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-200/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-55 dark:text-slate-100 dark:hover:bg-slate-700/50'

const primarySmallButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-blue-800 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-55 dark:border-sky-400/50 dark:bg-sky-500 dark:text-slate-900 dark:hover:bg-sky-400'

const loginLinkClass =
  'inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 no-underline shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'

const filterSelectClass =
  'mt-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'

export function SlotsPage() {
  const { isAuthenticated } = useAuth()
  const [filterStatus, setFilterStatus] = useState('available')
  const [page, setPage] = useState(1)
  const [listData, setListData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busySlotId, setBusySlotId] = useState(null)
  const [pendingBookedIds, setPendingBookedIds] = useState(() => new Set())
  const [slotToBook, setSlotToBook] = useState(null)
  const loadSlots = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const res = await fetchSlots({
        status: filterStatus,
        page,
        pageSize: 12,
      })
      setListData(res)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [filterStatus, page])

  useEffect(() => {
    startTransition(() => {
      void loadSlots()
    })
  }, [loadSlots])

  function closeBookModal() {
    setSlotToBook(null)
  }

  async function confirmBooking(slotId) {
    setSuccess('')
    setError('')

    setPendingBookedIds((prev) => new Set(prev).add(slotId))
    setBusySlotId(slotId)

    try {
      await bookSlot(slotId)
      setSuccess('Booked — see My bookings.')
      setPendingBookedIds(new Set())
      setSlotToBook(null)
      await loadSlots()
    } catch (e) {
      setError(e.message)
      setSlotToBook(null)
      setPendingBookedIds((prev) => {
        const next = new Set(prev)
        next.delete(slotId)
        return next
      })
    } finally {
      setBusySlotId(null)
    }
  }

  function getShownStatus(slot) {
    if (pendingBookedIds.has(slot.id)) return 'booked'
    return slot.status
  }

  const isConfirmingThisSlot =
    slotToBook != null && busySlotId === slotToBook.id

  const modalRange =
    slotToBook != null
      ? formatSlotRange(slotToBook.starts_at, slotToBook.ends_at)
      : null

  function handleModalConfirm() {
    if (slotToBook) {
      void confirmBooking(slotToBook.id)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-md dark:border-slate-600/80 dark:bg-slate-800 dark:shadow-black/20">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Available slots
      </h1>
      <p className="mb-4 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
        Only upcoming slots are listed (past start times are hidden). Log in to book.
      </p>

      <ConfirmModal
        open={slotToBook != null}
        title="Confirm booking"
        confirmLabel="Yes, book this slot"
        cancelLabel="Cancel"
        onCancel={closeBookModal}
        onConfirm={handleModalConfirm}
        busy={isConfirmingThisSlot}
      >
        {modalRange && (
          <>
            <p className="mt-0 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
              <strong className="text-slate-900 dark:text-slate-100">{modalRange.date}</strong>
              <br />
              {modalRange.time}
            </p>
            <p className="mb-0 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
              Are you sure? You can cancel later from My bookings
            </p>
          </>
        )}
      </ConfirmModal>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-sm text-slate-900 dark:text-slate-100">
          Filter
          <select
            className={filterSelectClass}
            value={filterStatus}
            onChange={(e) => {
              setPage(1)
              setFilterStatus(e.target.value)
            }}
          >
            <option value="">All</option>
            <option value="available">Available only</option>
            <option value="booked">Booked only</option>
          </select>
        </label>
        <button
          type="button"
          className={ghostButtonClass}
          onClick={loadSlots}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {success && <Banner type="success">{success}</Banner>}
      {error && <Banner type="error">{error}</Banner>}

      {loading && (
        <p className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
          Loading slots…
        </p>
      )}

      {!loading && listData && (
        <>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {listData.items.length === 0 && (
              <li className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
                No slots for this filter.
              </li>
            )}

            {listData.items.map((slot) => {
              const { date, time } = formatSlotRange(slot.starts_at, slot.ends_at)
              const shownStatus = getShownStatus(slot)
              const past = isSlotInPast(slot.starts_at)

              const userCanBook =
                isAuthenticated && shownStatus === 'available' && !past
              const showLoginLink =
                !isAuthenticated && shownStatus === 'available' && !past
              const showClosedLabel = past && shownStatus === 'available'

              return (
                <li
                  key={slot.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/90 bg-white px-4 py-3 shadow-sm transition hover:border-blue-600/25 hover:shadow-md dark:border-slate-600/80 dark:bg-slate-900/50 dark:hover:border-sky-500/30"
                >
                  <div className="flex flex-col gap-0.5 text-sm">
                    <strong className="text-slate-900 dark:text-slate-100">{date}</strong>
                    <span className="text-slate-600 dark:text-slate-400">{time}</span>
                    <span
                      className={`mt-1 w-fit rounded-md px-1.5 py-0.5 text-[0.72rem] font-medium uppercase tracking-wide ${badgeClassForStatus(shownStatus, past)}`}
                    >
                      {past ? 'past' : shownStatus}
                    </span>
                  </div>

                  {userCanBook ? (
                    <button
                      type="button"
                      className={primarySmallButtonClass}
                      disabled={busySlotId === slot.id}
                      onClick={() => setSlotToBook(slot)}
                    >
                      {busySlotId === slot.id ? 'Booking…' : 'Book'}
                    </button>
                  ) : showLoginLink ? (
                    <Link to="/login" className={loginLinkClass}>
                      Log in to book
                    </Link>
                  ) : showClosedLabel ? (
                    <span className="text-[0.85rem] text-slate-600 dark:text-slate-400">
                      Closed
                    </span>
                  ) : null}
                </li>
              )
            })}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              className={ghostButtonClass}
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
              Page {listData.page} / {listData.totalPages} ({listData.total} slots)
            </span>
            <button
              type="button"
              className={ghostButtonClass}
              disabled={page >= listData.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
