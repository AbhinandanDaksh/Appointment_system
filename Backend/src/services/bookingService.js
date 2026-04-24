import { AppError } from '../utils/AppError.js'
import { config } from '../config.js'

function toIso(v) {
  if (v == null) return null
  const d = v instanceof Date ? v : new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

function toApiBookingRow(row) {
  return {
    id: row.id,
    slotId: row.slot_id ?? row.slotId,
    startsAt: toIso(row.starts_at ?? row.startsAt),
    endsAt: toIso(row.ends_at ?? row.endsAt),
    createdAt: toIso(row.created_at ?? row.createdAt),
  }
}

export function createBookingService(slotRepo, bookingRepo) {
  const minHoursBeforeCancel = Number(config.cancellationMinHoursBeforeStart) || 2

  return {
 
    async book(userId, body) {
      const { slotId } = body


      const slot = await slotRepo.findById(slotId)
      if (!slot) {
        throw new AppError('SLOT_NOT_FOUND', 'Slot not found', 404)
      }

      if (slot.status !== 'available') {
        throw new AppError('SLOT_UNAVAILABLE', 'Slot not available', 409)
      }

      if (new Date(slot.starts_at) <= new Date()) {
        throw new AppError('PAST_SLOT', 'Cannot book past slot', 400)
      }

      const sameDay = await bookingRepo.hasActiveBookingOnSameUtcDayAs(
        userId,
        slot.starts_at,
      )
      if (sameDay) {
        throw new AppError(
          'ONE_PER_DAY',
          'You already have an appointment on this calendar day',
          409,
        )
      }

      const overlaps = await bookingRepo.hasOverlappingActive(
        userId,
        slot.starts_at,
        slot.ends_at,
      )
      if (overlaps) {
        throw new AppError(
          'OVERLAPPING_BOOKING',
          'This time overlaps another of your appointments',
          409,
        )
      }

      const claimed = await slotRepo.claimIfAvailable(slotId)
      if (!claimed) {
        throw new AppError('SLOT_UNAVAILABLE', 'Slot not available', 409)
      }

      let bookingId
      try {
        bookingId = await bookingRepo.insertActive({ userId, slotId })
      } catch (e) {
        await slotRepo.setStatus(slotId, 'available')
        if (e?.code === 11000) {
          throw new AppError(
            'SLOT_TAKEN',
            'This slot was just booked by someone else',
            409,
          )
        }
        throw e
      }

      return {
        id: bookingId,
        slotId: slot.id,
        startsAt: toIso(slot.starts_at),
        endsAt: toIso(slot.ends_at),
      }
    },

    async listMine(userId) {
      const bookings = await bookingRepo.listActiveForUser(userId)
      return bookings.map(toApiBookingRow)
    },

  
    async cancel(userId, bookingId) {
      const booking = await bookingRepo.findActiveByIdForUser(
        bookingId,
        userId
      )

      if (!booking) {
        throw new AppError('BOOKING_NOT_FOUND', 'Booking not found', 404)
      }

      const start = new Date(booking.starts_at)
      if (Number.isNaN(start.getTime())) {
        throw new AppError('BOOKING_INVALID', 'Booking has invalid slot time', 400)
      }

      const now = Date.now()
      if (now >= start.getTime()) {
        throw new AppError(
          'CANCEL_TOO_LATE',
          'Cannot cancel an appointment that has already started',
          400,
        )
      }

      const cancelNotAfter = start.getTime() - minHoursBeforeCancel * 60 * 60 * 1000
      if (now >= cancelNotAfter) {
        throw new AppError(
          'CANCEL_WINDOW',
          `Cancellation is only allowed more than ${minHoursBeforeCancel} hours before the start time`,
          400,
        )
      }

      const result = await bookingRepo.cancel(bookingId, userId)

      if (!result) {
        throw new AppError('BOOKING_NOT_FOUND', 'Booking not found', 404)
      }

      await slotRepo.setStatus(booking.slot_id, 'available')

      return { cancelled: true }
    },
  }
}