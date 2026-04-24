import { apiClient, setToken } from './client'

export async function register(email, password) {
  const data = await apiClient.post('/auth/register', { email, password })
  setToken(data.token)
  return data
}

export async function login(email, password) {
  const data = await apiClient.post('/auth/login', { email, password })
  setToken(data.token)
  return data
}

export function logout() {
  setToken(null)
}
