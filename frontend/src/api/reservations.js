import api from './client'

export const getReservations = () => api.get('/reservations')
export const getReservation = (id) => api.get(`/reservations/${id}`)
export const createReservation = (data) => api.post('/reservations', data)
export const confirmReservation = (id) => api.put(`/reservations/${id}/confirm`)
export const startRental = (id) => api.put(`/reservations/${id}/start`)
export const completeRental = (id, data) => api.put(`/reservations/${id}/complete`, data)
export const cancelReservation = (id) => api.put(`/reservations/${id}/cancel`)
