import axios from 'axios'

export const gioapiClient = axios.create({
  baseURL: import.meta.env.VITE_GIOAPI_URL ?? '/api/gioapi',
  headers: {
    'Content-Type': 'application/json',
  },
})

gioapiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gioapi_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
