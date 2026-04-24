import { fail } from '../utils/apiResponse.js'
import { AppError } from '../utils/AppError.js'

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, err.status, err.details)
  }
  if (err.name === 'ZodError') {
    return fail(res, 'VALIDATION_ERROR', 'Invalid request data', 401, err.flatten?.())
  }
  console.error(err)
  return fail(res, 'INTERNAL_ERROR', 'Something went wrong', 500)
}
