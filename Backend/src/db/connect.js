import mongoose from 'mongoose'
import { config } from '../config.js'


export async function connectMongo() {
  try {
    await mongoose.connect(config.mongoUri)
    console.log('MongoDB connectedd')
  } catch (error) {
    console.log('Connection error:', error.message)
  }
}


export async function disconnectMongo() {
  try {
    await mongoose.disconnect()
    console.log('MongoDB disconnected')
  } catch (error) {
    console.log('Disconnection error:', error.message)
  }
}