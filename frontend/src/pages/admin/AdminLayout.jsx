import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import api from '../../api'

const tabs = [
  { to: '/admin/vehicles', label: 'Vehicles' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/reservations', label: 'Reservations' },
  { to: '/admin/report', label: 'Report' },
]

function AdminLayout({ user, onLogout }) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await api.post('/auth/logout')
    onLogout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 flex items-center px-6 py-0 shadow-sm">
        <h1 className="text-lg font-bold mr-8 tracking-tight text-indigo-600">VRS Admin</h1>

        <nav className="flex items-center gap-1 flex-1">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `px-5 py-4 text-sm font-medium transition-all duration-150 border-b-2 ${
                  isActive
                    ? 'text-indigo-600 border-indigo-600'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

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

export default AdminLayout
