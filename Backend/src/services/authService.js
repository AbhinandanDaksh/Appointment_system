import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { AppError } from '../utils/AppError.js'

export function createAuthService(userRepo) {
  return {

    async register(body) {
      const { email, password } = body


      const existingUser = await userRepo.findByEmail(email)
      if (existingUser) {
        throw new AppError('EMAIL_IN_USE', 'Email already exists', 409)
      }


      const passwordHash = bcrypt.hashSync(password, 10)


      const user = await userRepo.create({
        email,
        passwordHash,
      })


      const token = generateToken(user)

      return {
        user: { id: user.id, email: user.email },
        token,
      }
    },


    async login(body) {
      const { email, password } = body

      const user = await userRepo.findByEmail(email)

      if (!user) {
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401)
      }


      const isMatch = bcrypt.compareSync(password, user.password_hash)

      if (!isMatch) {
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401)
      }

      const token = generateToken(user)

      return {
        user: { id: user.id, email: user.email },
        token,
      }
    },
  }
}


function generateToken(user) {
  return jwt.sign(
    { email: user.email },
    config.jwtSecret,
    {
      subject: user.id,
      expiresIn: config.jwtExpiresIn,
    }
  )
}