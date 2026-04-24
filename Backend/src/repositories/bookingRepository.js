import { Booking } from '../models/Booking.js'

export function createBookingRepository() {
  return {
    async insertActive({ userId, slotId }) {
      const booking = await Booking.create({
        userId,
        slotId,
        status: 'active',
      })

      return booking._id.toString()
    },

    async findActiveByIdForUser(bookingId, userId) {
      const booking = await Booking.findOne({
        _id: bookingId,
        userId,
        status: 'active',
      }).populate('slotId')

      if (!booking) return null
      if (!booking.slotId) return null

      return {
        id: booking._id.toString(),
        slot_id: booking.slotId._id.toString(),
        starts_at: booking.slotId.startsAt,
        ends_at: booking.slotId.endsAt,
        created_at: booking.createdAt,
      }
    },

    async listActiveForUser(userId) {
      const bookings = await Booking.find({
        userId,
        status: 'active',
      }).populate('slotId')

      return bookings
        .filter((b) => b.slotId != null)
        .map((b) => ({
          id: b._id.toString(),
          slot_id: b.slotId._id.toString(),
          starts_at: b.slotId.startsAt,
          ends_at: b.slotId.endsAt,
          created_at: b.createdAt,
        }))
    },

    async cancel(bookingId, userId) {
      const result = await Booking.updateOne(
        { _id: bookingId, userId, status: 'active' },
        { $set: { status: 'cancelled' } }
      )

      return result.modifiedCount
    },

    async countActiveForUser(userId) {
      return Booking.countDocuments({
        userId,
        status: 'active',
      })
    },

    async hasOverlappingActive(userId, startsAt, endsAt) {
      const bookings = await Booking.find({
        userId,
        status: 'active',
      }).populate('slotId')

      return bookings.some((b) => {
        if (!b.slotId) return false
        const s = new Date(b.slotId.startsAt)
        const e = new Date(b.slotId.endsAt)

        return s < new Date(endsAt) && e > new Date(startsAt)
      })
    },

    async hasActiveBookingOnSameUtcDayAs(userId, slotStartsAt) {
      const t = new Date(slotStartsAt)
      if (Number.isNaN(t.getTime())) return false

      const y = t.getUTCFullYear()
      const m = t.getUTCMonth()
      const d = t.getUTCDate()
      const dayStart = new Date(Date.UTC(y, m, d, 0, 0, 0, 0))
      const dayEnd = new Date(Date.UTC(y, m, d + 1, 0, 0, 0, 0))

      const bookings = await Booking.find({
        userId,
        status: 'active',
      }).populate('slotId')

      return bookings.some((b) => {
        if (!b.slotId) return false
        const s = new Date(b.slotId.startsAt)
        return s >= dayStart && s < dayEnd
      })
    },
  }
}