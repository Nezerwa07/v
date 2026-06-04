import { useState, useEffect } from 'react'
import api from '../../api'

function Customers() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ full_name: '', national_id: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.full_name.trim()) errs.full_name = 'Full name is required'
    else if (!/^[a-zA-Z\s]+$/.test(form.full_name)) errs.full_name = 'Only letters and spaces allowed'
    if (!form.national_id.trim()) errs.national_id = 'National ID is required'
    else if (!/^\d+$/.test(form.national_id)) errs.national_id = 'Must contain only numbers'
    if (!form.phone.trim()) errs.phone = 'Phone is required'
    else if (!/^\d{7,15}$/.test(form.phone)) errs.phone = 'Enter a valid phone number (7-15 digits)'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const fetchCustomers = async () => {
    const { data } = await api.get('/customers')
    setCustomers(data)
  }

  useEffect(() => { fetchCustomers() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ full_name: '', national_id: '', phone: '', email: '', address: '' })
    setErrors({})
    setShowForm(true)
  }

  const openEdit = (c) => {
    setEditing(c.id)
    setForm({ full_name: c.full_name, national_id: c.national_id, phone: c.phone, email: c.email || '', address: c.address || '' })
    setErrors({})
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (editing) {
      await api.put(`/customers/${editing}`, form)
    } else {
      await api.post('/customers', form)
    }
    setShowForm(false)
    fetchCustomers()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return
    await api.delete(`/customers/${id}`)
    fetchCustomers()
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    let filtered = value
    if (name === 'national_id' || name === 'phone') filtered = value.replace(/\D/g, '')
    setForm({ ...form, [name]: filtered })
    if (errors[name]) setErrors({ ...errors, [name]: '' })
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Customers</h2>
        <button onClick={openCreate}
          className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">
          + Add Customer
        </button>
      </div>

      <div className="relative mb-5">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400"
        />
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-6 grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <input name="full_name" value={form.full_name} onChange={handleChange} placeholder="Enter full name" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.full_name ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.full_name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.full_name}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">National ID</label>
            <input name="national_id" value={form.national_id} onChange={handleChange} placeholder="National ID number" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.national_id ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.national_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.national_id}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input name="email" value={form.email} onChange={handleChange} placeholder="email@example.com" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.email ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} placeholder="Customer address" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400" rows="2" />
          </div>
          <div className="flex gap-2 items-end">
            <button type="submit" className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">{editing ? 'Update' : 'Save'}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
              <th className="p-4 text-left font-semibold">Full Name</th>
              <th className="p-4 text-left font-semibold">National ID</th>
              <th className="p-4 text-left font-semibold">Phone</th>
              <th className="p-4 text-left font-semibold">Email</th>
              <th className="p-4 text-left font-semibold">Address</th>
              <th className="p-4 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers
              .filter((c) =>
                [c.full_name, c.national_id, c.phone, c.email].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              )
              .map((c) => (
              <tr key={c.id} className="border-t border-gray-100 hover:bg-indigo-50/30 transition">
                <td className="p-4 font-medium text-gray-900">{c.full_name}</td>
                <td className="p-4 text-gray-600">{c.national_id}</td>
                <td className="p-4 text-gray-600">{c.phone}</td>
                <td className="p-4 text-gray-600">{c.email || '-'}</td>
                <td className="p-4 text-gray-600">{c.address || '-'}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(c)} className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer">Edit</button>
                    <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:text-red-800 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition cursor-pointer">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {customers.filter((c) =>
                [c.full_name, c.national_id, c.phone, c.email].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              ).length === 0 && (
              <tr><td colSpan="6" className="p-8 text-center text-gray-400">No customers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Customers
