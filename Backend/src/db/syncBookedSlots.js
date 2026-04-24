import { Booking } from '../models/Booking.js'
import { Slot } from '../models/Slot.js'


export async function syncBookedFlagsFromBookings() {
  const active = await Booking.find({ status: 'active' }).select('slotId').lean()
  if (active.length === 0) return

  const ids = active.map((b) => b.slotId)
  await Slot.updateMany({ _id: { $in: ids } }, { $set: { status: 'booked' } })
}
