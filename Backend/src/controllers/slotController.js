import { ok } from '../utils/apiResponse.js'

export function createSlotController(slotService) {
  return {
    async list(req, res, next) {
      try {
        const result = await slotService.list(req.query)
        return ok(res, result)
      } catch (error) {
        next(error)
      }
    },
  }
}