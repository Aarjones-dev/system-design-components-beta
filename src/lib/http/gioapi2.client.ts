import axios from 'axios'

export const gioapi2Client = axios.create({
  baseURL: import.meta.env.VITE_GIOAPI2_URL ?? '/api/gioapi2',
  headers: {
    'Content-Type': 'application/json',
  },
})

gioapi2Client.interceptors.request.use((config) => {
  const token = localStorage.getItem('gioapi2_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
