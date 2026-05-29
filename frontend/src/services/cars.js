import api from './api'

export const fetchCars = async (params) => {
  const res = await api.get('/api/cars', { params })
  return res.data
}

export const fetchCarById = async (id) => {
  const res = await api.get(`/api/cars/${id}`)
  return res.data
}

export const createCar = async (carData) => {
  const res = await api.post('/api/cars', carData)
  return res.data
}

export const updateCar = async (carId, carData) => {
  const res = await api.put(`/api/cars/${carId}`, carData)
  return res.data
}

export const uploadSplat = async (carId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post(`/api/cars/${carId}/upload-splat`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}

export const uploadModel = async (carId, file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await api.post(`/api/cars/${carId}/upload-model`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data
}

export const uploadPhotosFolder = async (carId, formData, onUploadProgress) => {
  const res = await api.post(`/api/cars/${carId}/upload-photos`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
  return res.data
}
