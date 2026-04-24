import { ok } from '../utils/apiResponse.js'

export function createBookingController(bookingService) {
  return {

    async book(req, res, next) {
      try {
        const result = await bookingService.book(req.user.id, req.body)
        return ok(res, result, 201)
      } catch (error) {
        next(error)
      }
    },


    async listMine(req, res, next) {
      try {
        const result = await bookingService.listMine(req.user.id)
        return ok(res, result)
      } catch (error) {
        next(error)
      }
    },

    async cancel(req, res, next) {
      try {
        const result = await bookingService.cancel(
          req.user.id,
          req.params.id
        )
        return ok(res, result)
      } catch (error) {
        next(error)
      }
    },
  }
}