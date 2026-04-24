import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { fail } from '../utils/apiResponse.js'

export function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
      return fail(res, 'UNAUTHORIZED', 'Token required', 401)
    }

    const token = header.split(' ')[1]

    
    const decoded = jwt.verify(token, config.jwtSecret)

   
    req.user = {
      id: decoded.sub,
      email: decoded.email,
    }

    next()
  } catch (error) {
    return fail(res, 'UNAUTHORIZED', 'Invalid or expired token', 401)
  }
}