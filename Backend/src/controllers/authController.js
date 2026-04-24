import { ok } from '../utils/apiResponse.js'

export function createAuthController(authService) {
  return {

    async register(req, res, next) {
      try {
        const result = await authService.register(req.body)
        return ok(res, result, 201)
      } catch (error) {
        next(error)
      }
    },


    async login(req, res, next) {
      try {
        const result = await authService.login(req.body)
        return ok(res, result)
      } catch (error) {
        next(error)
      }
    },
  }
}