import { useState, useEffect } from 'react'
import api from '../../api'

function Vehicles() {
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    plate_number: '', brand: '', model: '', year: '', vehicle_type: '', purchase_price: '', status: 'available',
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.plate_number.trim()) errs.plate_number = 'Plate number is required'
    if (!form.brand.trim()) errs.brand = 'Brand is required'
    else if (!/^[a-zA-Z\s]+$/.test(form.brand)) errs.brand = 'Brand must contain only letters'
    if (!form.model.trim()) errs.model = 'Model is required'
    if (!form.year) errs.year = 'Year is required'
    else if (form.year < 1990 || form.year > 2026) errs.year = 'Year must be between 1990 and 2026'
    if (!form.vehicle_type.trim()) errs.vehicle_type = 'Vehicle type is required'
    if (!form.purchase_price || Number(form.purchase_price) <= 0) errs.purchase_price = 'Enter a valid price'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const fetchVehicles = async () => {
    const { data } = await api.get('/vehicles')
    setVehicles(data)
  }

  useEffect(() => { fetchVehicles() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ plate_number: '', brand: '', model: '', year: '', vehicle_type: '', purchase_price: '', status: 'available' })
    setErrors({})
    setShowForm(true)
  }

  const openEdit = (v) => {
    setEditing(v.id)
    setForm({ plate_number: v.plate_number, brand: v.brand, model: v.model, year: v.year, vehicle_type: v.vehicle_type, purchase_price: v.purchase_price, status: v.status })
    setErrors({})
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (editing) {
      await api.put(`/vehicles/${editing}`, form)
    } else {
      await api.post('/vehicles', form)
    }
    setShowForm(false)
    fetchVehicles()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return
    await api.delete(`/vehicles/${id}`)
    fetchVehicles()
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' })
  }

  const statusBadge = (status) => {
    const colors = {
      available: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      rented: 'bg-amber-50 text-amber-700 border border-amber-200',
      maintenance: 'bg-orange-50 text-orange-700 border border-orange-200',
      retired: 'bg-gray-100 text-gray-600 border border-gray-200',
      reserved: 'bg-blue-50 text-blue-700 border border-blue-200',
    }
    return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Vehicles</h2>
        <button onClick={openCreate}
          className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">
          + Add Vehicle
        </button>
      </div>

      <div className="relative mb-5">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          type="text"
          placeholder="Search vehicles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400"
        />
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-6 grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Plate Number</label>
            <input name="plate_number" value={form.plate_number} onChange={handleChange} placeholder="e.g. RAA001A" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.plate_number ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.plate_number && <p className="text-red-500 text-xs mt-1 ml-1">{errors.plate_number}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Brand</label>
            <input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Toyota" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.brand ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.brand && <p className="text-red-500 text-xs mt-1 ml-1">{errors.brand}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Model</label>
            <input name="model" value={form.model} onChange={handleChange} placeholder="e.g. Corolla" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.model ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.model && <p className="text-red-500 text-xs mt-1 ml-1">{errors.model}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Year</label>
            <input name="year" type="number" value={form.year} onChange={handleChange} placeholder="e.g. 2020" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.year ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.year && <p className="text-red-500 text-xs mt-1 ml-1">{errors.year}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Vehicle Type</label>
            <input name="vehicle_type" value={form.vehicle_type} onChange={handleChange} placeholder="e.g. Sedan" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.vehicle_type ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.vehicle_type && <p className="text-red-500 text-xs mt-1 ml-1">{errors.vehicle_type}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Purchase Price</label>
            <input name="purchase_price" type="number" step="0.01" value={form.purchase_price} onChange={handleChange} placeholder="0.00" className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400 ${errors.purchase_price ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.purchase_price && <p className="text-red-500 text-xs mt-1 ml-1">{errors.purchase_price}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
            <select name="status" value={form.status} onChange={handleChange} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
              <option value="available">Available</option>
              <option value="rented">Rented</option>
              <option value="maintenance">Maintenance</option>
              <option value="retired">Retired</option>
              <option value="reserved">Reserved</option>
            </select>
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
              <th className="p-4 text-left font-semibold">Plate</th>
              <th className="p-4 text-left font-semibold">Brand</th>
              <th className="p-4 text-left font-semibold">Model</th>
              <th className="p-4 text-left font-semibold">Year</th>
              <th className="p-4 text-left font-semibold">Type</th>
              <th className="p-4 text-left font-semibold">Price</th>
              <th className="p-4 text-left font-semibold">Status</th>
              <th className="p-4 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles
              .filter((v) =>
                [v.plate_number, v.brand, v.model, v.vehicle_type].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              )
              .map((v) => (
              <tr key={v.id} className="border-t border-gray-100 hover:bg-indigo-50/30 transition">
                <td className="p-4 font-medium text-gray-900">{v.plate_number}</td>
                <td className="p-4 text-gray-600">{v.brand}</td>
                <td className="p-4 text-gray-600">{v.model}</td>
                <td className="p-4 text-gray-600">{v.year}</td>
                <td className="p-4 text-gray-600">{v.vehicle_type}</td>
                <td className="p-4 text-gray-600 font-medium">{Number(v.purchase_price).toLocaleString()}</td>
                <td className="p-4">{statusBadge(v.status)}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(v)} className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer">Edit</button>
                    <button onClick={() => handleDelete(v.id)} className="text-red-600 hover:text-red-800 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition cursor-pointer">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {vehicles.filter((v) =>
                [v.plate_number, v.brand, v.model, v.vehicle_type].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              ).length === 0 && (
              <tr><td colSpan="8" className="p-8 text-center text-gray-400">No vehicles found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Vehicles
