import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import api from './api'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminLayout from './pages/admin/AdminLayout'
import Vehicles from './pages/admin/Vehicles'
import Customers from './pages/admin/Customers'
import Reservations from './pages/admin/Reservations'
import Report from './pages/admin/Report'
import CustomerLayout from './pages/customer/CustomerLayout'
import MyReservations from './pages/customer/MyReservations'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  const defaultPath = user?.role === 'admin' ? '/admin/vehicles' : '/my-reservations'

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={defaultPath} /> : <Login onLogin={setUser} />} />
      <Route path="/register" element={user ? <Navigate to={defaultPath} /> : <Register />} />
      <Route path="/admin" element={user?.role === 'admin' ? <AdminLayout user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to="vehicles" />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="customers" element={<Customers />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="report" element={<Report />} />
      </Route>
      <Route path="/my-reservations" element={user?.role === 'customer' ? <CustomerLayout user={user} onLogout={() => setUser(null)} /> : <Navigate to="/login" />}>
        <Route index element={<MyReservations />} />
      </Route>
      <Route path="*" element={<Navigate to={defaultPath} />} />
    </Routes>
  )
}

export default App
