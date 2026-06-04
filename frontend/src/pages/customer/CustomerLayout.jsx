import { Outlet, useNavigate } from 'react-router-dom'
import api from '../../api'

function CustomerLayout({ user, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await api.post('/auth/logout')
    onLogout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 flex items-center px-6 py-0 shadow-sm">
        <h1 className="text-lg font-bold mr-8 tracking-tight text-indigo-600">VRS Customer</h1>

        <div className="flex items-center gap-1 flex-1">
          <span className="px-5 py-4 text-sm font-medium text-indigo-600 border-b-2 border-indigo-600">My Reservations</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500 font-medium">{user.username}</span>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default CustomerLayout
