import express from 'express'
import cors from 'cors'

import { connectMongo } from './db/connect.js'
import { seedSlots } from './db/seedSlots.js'
import { syncBookedFlagsFromBookings } from './db/syncBookedSlots.js'

import { createUserRepository } from './repositories/userRepository.js'
import { createSlotRepository } from './repositories/slotRepository.js'
import { createBookingRepository } from './repositories/bookingRepository.js'

import { createAuthService } from './services/authService.js'
import { createSlotService } from './services/slotService.js'
import { createBookingService } from './services/bookingService.js'

import { createAuthController } from './controllers/authController.js'
import { createSlotController } from './controllers/slotController.js'
import { createBookingController } from './controllers/bookingController.js'

import { createRouter } from './routes/index.js'
import { errorHandler } from './middleware/errorHandler.js'

export async function createApp() {
 
  await connectMongo()
  await seedSlots()
  await syncBookedFlagsFromBookings()

  const userRepo = createUserRepository()
  const slotRepo = createSlotRepository()
  const bookingRepo = createBookingRepository()


  const authService = createAuthService(userRepo)
  const slotService = createSlotService(slotRepo)
  const bookingService = createBookingService(slotRepo, bookingRepo)

  
  const authController = createAuthController(authService)
  const slotController = createSlotController(slotService)
  const bookingController = createBookingController(bookingService)

  const app = express()

  app.use(cors())
  app.use(express.json())

 
  app.use('/api', createRouter({
    authController,
    slotController,
    bookingController,
  }))


  app.use(errorHandler)

  return app
}