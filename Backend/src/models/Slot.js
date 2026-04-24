import mongoose from 'mongoose'

const slotSchema = new mongoose.Schema(
  {
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['available', 'booked'],
      default: 'available',
    },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } },
)

slotSchema.index({ startsAt: 1, endsAt: 1 }, { unique: true })
slotSchema.index({ status: 1, startsAt: 1 })

export const Slot = mongoose.model('Slot', slotSchema)
