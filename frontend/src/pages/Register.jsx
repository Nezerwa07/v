import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Register() {
  const [form, setForm] = useState({
    password: '',
    full_name: '',
    national_id: '',
    phone: '',
    email: '',
    address: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}

    if (!form.full_name.trim()) {
      errs.full_name = 'Full name is required'
    } else if (!/^[a-zA-Z\s]+$/.test(form.full_name)) {
      errs.full_name = 'Full name must contain only letters and spaces'
    }

    if (!form.password) {
      errs.password = 'Password is required'
    } else if (form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters'
    }

    if (!form.national_id.trim()) {
      errs.national_id = 'National ID is required'
    } else if (!/^\d+$/.test(form.national_id)) {
      errs.national_id = 'National ID must contain only numbers'
    }

    if (!form.phone.trim()) {
      errs.phone = 'Phone number is required'
    } else if (!/^\+?\d{7,15}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      errs.phone = 'Enter a valid phone number (7-15 digits)'
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Enter a valid email address'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    let filtered = value

    if (name === 'national_id' || name === 'phone') {
      filtered = value.replace(/\D/g, '')
    }

    setForm({ ...form, [name]: filtered })
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    setSuccess('')

    if (!validate()) return

    setLoading(true)

    try {
      const { data } = await axios.post('http://localhost:3000/api/auth/register', form)
      setSuccess(data.message)
      setForm({
        password: '',
        full_name: '',
        national_id: '',
        phone: '',
        email: '',
        address: '',
      })
      setErrors({})
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-2xl shadow-indigo-500/5 w-full max-w-lg border border-gray-100"
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Create Account</h1>
          <p className="text-sm text-gray-500 mt-1">Register for Vehicle Rental System</p>
        </div>

        {serverError && (
          <p className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl mb-6 text-sm text-center">
            {serverError}
          </p>
        )}

        {success && (
          <p className="bg-emerald-50 border border-emerald-200 text-emerald-600 px-4 py-2.5 rounded-xl mb-6 text-sm text-center">
            {success}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 mb-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${
                errors.full_name ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.full_name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.full_name}</p>}
          </div>

          <div className="mb-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 6 characters"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${
                errors.password ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
          </div>

          <div className="mb-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">National ID</label>
            <input
              type="text"
              name="national_id"
              value={form.national_id}
              onChange={handleChange}
              placeholder="National ID number"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${
                errors.national_id ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.national_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.national_id}</p>}
          </div>

          <div className="mb-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone number"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${
                errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone}</p>}
          </div>

          <div className="col-span-2 mb-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="your@email.com (optional)"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${
                errors.email ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
          </div>

          <div className="col-span-2 mb-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows="2"
              placeholder="Your address (optional)"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-500/20 transition-all duration-200 mt-2"
        >
          {loading ? 'Registering...' : 'Create Account'}
        </button>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold transition">
              Sign in here
            </Link>
          </p>
        </div>
      </form>
    </div>
  )
}

export default Register
