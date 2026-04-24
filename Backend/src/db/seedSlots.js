import { Slot } from '../models/Slot.js'

export async function seedSlots() {
  try {
    const now = new Date()

    for (let i = 0; i < 7; i++) {
      const currentDay = new Date()
      currentDay.setDate(now.getDate() + i)

      const day = currentDay.getDay()

      if (day === 0 || day === 6) continue


      for (let hour = 9; hour < 17; hour++) {
        const start = new Date(currentDay)
        start.setHours(hour, 0, 0, 0)

        const end = new Date(start)
        end.setHours(hour + 1)


        if (end <= now) continue

        await Slot.updateOne(
          { startsAt: start, endsAt: end },
          { $setOnInsert: { status: 'available' } },
          { upsert: true }
        )
      }
    }

    console.log('Slots created successfullyy')
  } catch (error) {
    console.log('Error creating slots:', error.message)
  }
}