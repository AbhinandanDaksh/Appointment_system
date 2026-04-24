import axios from 'axios'


const TOKEN_KEY = 'appointment_token'


export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}


export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

function apiErrorMessage(status, json, statusText = '') {
  let msg = json?.error?.message || statusText || 'Request failed'
  if (status === 502 || status === 503) {
    msg =
      'API server not reachable. In one terminal run: cd backend && npm run dev (wait for “API listening”), then retry.'
  }
  return msg
}


function isPublicAuthPath(url) {
  const pathOnly = String(url ?? '').split('?')[0]
  return (
    pathOnly.includes('/auth/login') || pathOnly.includes('/auth/register')
  )
}



export const apiClient = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
})


apiClient.interceptors.request.use((config) => {
  if (config.skipToken) {
    return config
  }
  const url = config.url ?? ''
  if (!isPublicAuthPath(url)) {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    const json = response.data
    if (json && json.success === false) {
      const msg = apiErrorMessage(response.status, json)
      const err = new Error(msg)
      err.code = json?.error?.code || 'REQUEST_ERROR'
      err.status = response.status
      return Promise.reject(err)
    }
    return json && 'data' in json ? json.data : json
  },
  (error) => {
    const res = error.response
    if (res) {
      const json = res.data && typeof res.data === 'object' ? res.data : {}
      const msg = apiErrorMessage(res.status, json, res.statusText)
      const err = new Error(msg)
      err.code = json?.error?.code || 'REQUEST_ERROR'
      err.status = res.status
      return Promise.reject(err)
    }
    return Promise.reject(
      error instanceof Error ? error : new Error('Network error'),
    )
  },
)


export function api(path, { method = 'GET', body, token } = {}) {
  const config = {
    url: path,
    method,
    data: body,
  }
  if (token !== undefined) {
    config.skipToken = true
    if (token) {
      config.headers = { Authorization: `Bearer ${token}` }
    }
  }
  return apiClient.request(config)
}
