import { User } from '../models/User.js'

export function createUserRepository() {
  return {
    async findByEmail(email) {
      const user = await User.findOne({
        email: email.toLowerCase(),
      }).lean()

      if (!user) return null

      return {
        id: user._id.toString(),
        email: user.email,
        password_hash: user.passwordHash,
        created_at: user.createdAt,
      }
    },

    async create({ email, passwordHash }) {
      const user = await User.create({
        email: email.toLowerCase(),
        passwordHash,
      })

      return {
        id: user._id.toString(),
        email: user.email,
      }
    },
  }
}