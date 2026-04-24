export const config = {
  port: process.env.PORT || 3001,

  jwtSecret: process.env.JWT_SECRET || 'secret-key',

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/app',

  cancellationMinHoursBeforeStart:
    process.env.CANCELLATION_MIN_HOURS_BEFORE_START || 2,
}