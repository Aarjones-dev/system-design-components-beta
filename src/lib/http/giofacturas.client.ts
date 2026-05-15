import axios from 'axios'

export const giofacturasClient = axios.create({
  baseURL: import.meta.env.VITE_GIOFACTURAS_URL ?? '/api/giofacturas',
  headers: {
    'Content-Type': 'application/json',
  },
})

giofacturasClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('giofacturas_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
