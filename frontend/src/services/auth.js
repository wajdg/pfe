import api from './api'

export const login = async (credentials) => {
  const payload = {
    email: credentials.email,
    password: credentials.password || credentials.mot_de_passe,
  }

  const res = await api.post('/api/auth/login', payload)
  if (res?.data?.access_token) {
    localStorage.setItem('token', res.data.access_token)
  }
  return res.data
}

export const register = async (credentials) => {
  const payload = {
    email: credentials.email,
    password: credentials.password,
  }
  const res = await api.post('/api/auth/register', payload)
  return res.data
}

export const logout = () => { localStorage.removeItem('token') }

export const getUser = () => {
  const token = localStorage.getItem('token')
  if(!token) return null
  try{ return JSON.parse(atob(token.split('.')[1])) }catch{ return null }
}

export const setAuthToken = (token) => {
  if(token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  else delete api.defaults.headers.common['Authorization']
}
