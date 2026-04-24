import { Router } from 'express'
import { authRequired } from '../middleware/authRequired.js'

export function createRouter(deps) {
  const router = Router()


  router.post('/auth/register', deps.authController.register)
  router.post('/auth/login', deps.authController.login)
  router.get('/slots', deps.slotController.list)


  router.post('/bookings', authRequired, deps.bookingController.book)
  router.get('/bookings/me', authRequired, deps.bookingController.listMine)
  router.delete('/bookings/:id', authRequired, deps.bookingController.cancel)

  return router
}