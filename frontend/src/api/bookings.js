import { apiClient } from './client'

export function bookSlot(slotId) {
  return apiClient.post('/bookings', { slotId })
}

export function fetchMyBookings() {
  return apiClient.get('/bookings/me')
}

export function cancelBooking(id) {
  return apiClient.delete(`/bookings/${id}`)
}
