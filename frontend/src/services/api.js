import axios from 'axios'
import { API_BASE_URL } from '../lib/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  config.headers = config.headers || {}
  if(token) config.headers.Authorization = `Bearer ${token}`
  console.debug('[API Request]', config.method?.toUpperCase(), `${config.baseURL}${config.url}`)
  return config
})

api.interceptors.response.use(
  response => {
    console.debug('[API Response]', response.status, `${response.config.baseURL}${response.config.url}`, response.data)
    return response
  },
  error => {
    console.error('[API Error]', error.config ? `${error.config.baseURL}${error.config.url}` : 'unknown', error.response?.status, error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export default api
