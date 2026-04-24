import { Slot } from '../models/Slot.js'

function toRow(doc) {
  if (!doc) return null

  return {
    id: doc._id.toString(),
    starts_at: doc.startsAt,
    ends_at: doc.endsAt,
    status: doc.status,
  }
}


function buildFilter({ status, fromDate, toDate }) {
  const filter = {}

  if (status) filter.status = status


  filter.startsAt = { $gt: new Date() }

  if (fromDate) {
    filter.startsAt.$gte = new Date(fromDate)
  }
  if (toDate) {
    filter.startsAt.$lte = new Date(toDate)
  }

  return filter
}

export function createSlotRepository() {
  return {
    
    async findById(id) {
      const doc = await Slot.findById(id).lean()
      return toRow(doc)
    },

   
    async list({ status, fromDate, toDate, limit = 10, offset = 0 }) {
      const filter = buildFilter({ status, fromDate, toDate })

      const docs = await Slot.find(filter)
        .sort({ startsAt: 1 })
        .skip(offset)
        .limit(limit)
        .lean()

      return docs.map(toRow)
    },


    async count({ status, fromDate, toDate }) {
      const filter = buildFilter({ status, fromDate, toDate })
      return Slot.countDocuments(filter)
    },

   
    async setStatus(slotId, status) {
      await Slot.updateOne(
        { _id: slotId },
        { $set: { status } }
      )
    },

   
    async claimIfAvailable(slotId) {
      const result = await Slot.updateOne(
        { _id: slotId, status: 'available' },
        { $set: { status: 'booked' } }
      )

      return result.modifiedCount === 1
    },
  }
}