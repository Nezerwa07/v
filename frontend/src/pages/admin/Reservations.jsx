import { useState, useEffect } from 'react'
import api from '../../api'

function Reservations() {
  const [reservations, setReservations] = useState([])
  const [customers, setCustomers] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    customer_id: '', vehicle_id: '', reservation_date: '', start_date: '', end_date: '',
    rental_date: '', return_fee: '',
  })
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.customer_id) errs.customer_id = 'Select a customer'
    if (!form.vehicle_id) errs.vehicle_id = 'Select a vehicle'
    if (!form.reservation_date) errs.reservation_date = 'Reservation date is required'
    if (!form.start_date) errs.start_date = 'Start date is required'
    if (!form.end_date) errs.end_date = 'End date is required'
    else if (form.start_date && form.end_date <= form.start_date) errs.end_date = 'End date must be after start date'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const fetchAll = async () => {
    const [res, cust, veh] = await Promise.all([
      api.get('/reservations'),
      api.get('/customers'),
      api.get('/vehicles'),
    ])
    setReservations(res.data)
    setCustomers(cust.data)
    setVehicles(veh.data)
  }

  useEffect(() => { fetchAll() }, [])

  const openCreate = () => {
    const today = new Date().toISOString().split('T')[0]
    setForm({
      customer_id: '', vehicle_id: '', reservation_date: today, start_date: '', end_date: '',
      rental_date: '', return_fee: '',
    })
    setErrors({})
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    await api.post('/reservations', form)
    setShowForm(false)
    fetchAll()
  }

  const action = async (id, type) => {
    await api.put(`/reservations/${id}/${type}`)
    fetchAll()
  }

  const statusBadge = (status) => {
    const colors = {
      pending: 'bg-amber-50 text-amber-700 border border-amber-200',
      confirmed: 'bg-blue-50 text-blue-700 border border-blue-200',
      active: 'bg-purple-50 text-purple-700 border border-purple-200',
      completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      cancelled: 'bg-red-50 text-red-700 border border-red-200',
      reserved: 'bg-gray-100 text-gray-600 border border-gray-200',
    }
    return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reservations</h2>
        <button onClick={openCreate}
          className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">
          + New Reservation
        </button>
      </div>

      <div className="relative mb-5">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        <input
          type="text"
          placeholder="Search reservations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400"
        />
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-6 grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Reservation Date</label>
            <input type="date" name="reservation_date" value={form.reservation_date} onChange={(e) => { setForm({ ...form, reservation_date: e.target.value }); if (errors.reservation_date) setErrors({ ...errors, reservation_date: '' }) }} className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition ${errors.reservation_date ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.reservation_date && <p className="text-red-500 text-xs mt-1 ml-1">{errors.reservation_date}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Customer</label>
            <select name="customer_id" value={form.customer_id} onChange={(e) => { setForm({ ...form, customer_id: e.target.value }); if (errors.customer_id) setErrors({ ...errors, customer_id: '' }) }} className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition ${errors.customer_id ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
              <option value="">Select Customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}</option>)}
            </select>
            {errors.customer_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.customer_id}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Vehicle</label>
            <select name="vehicle_id" value={form.vehicle_id} onChange={(e) => { setForm({ ...form, vehicle_id: e.target.value }); if (errors.vehicle_id) setErrors({ ...errors, vehicle_id: '' }) }} className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition ${errors.vehicle_id ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate_number} - {v.brand} {v.model}</option>)}
            </select>
            {errors.vehicle_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.vehicle_id}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date</label>
            <input type="date" name="start_date" value={form.start_date} onChange={(e) => { setForm({ ...form, start_date: e.target.value }); if (errors.start_date) setErrors({ ...errors, start_date: '' }) }} className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition ${errors.start_date ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.start_date && <p className="text-red-500 text-xs mt-1 ml-1">{errors.start_date}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">End Date</label>
            <input type="date" name="end_date" value={form.end_date} onChange={(e) => { setForm({ ...form, end_date: e.target.value }); if (errors.end_date) setErrors({ ...errors, end_date: '' }) }} className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition ${errors.end_date ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
            {errors.end_date && <p className="text-red-500 text-xs mt-1 ml-1">{errors.end_date}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rental Date</label>
            <input type="date" name="rental_date" value={form.rental_date} onChange={(e) => setForm({ ...form, rental_date: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Return Fee</label>
            <input type="number" step="0.01" name="return_fee" value={form.return_fee} onChange={(e) => setForm({ ...form, return_fee: e.target.value })} placeholder="0.00" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400" />
          </div>
          <div className="flex gap-2 items-end">
            <button type="submit" className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
              <th className="p-4 text-left font-semibold">Res Date</th>
              <th className="p-4 text-left font-semibold">Customer</th>
              <th className="p-4 text-left font-semibold">Vehicle</th>
              <th className="p-4 text-left font-semibold">Start</th>
              <th className="p-4 text-left font-semibold">End</th>
              <th className="p-4 text-left font-semibold">Res Status</th>
              <th className="p-4 text-left font-semibold">Rental Date</th>
              <th className="p-4 text-left font-semibold">Rental Status</th>
              <th className="p-4 text-left font-semibold">Return Fee</th>
              <th className="p-4 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations
              .filter((r) =>
                [r.customer_name, r.plate_number, r.brand, r.model].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              )
              .map((r) => (
              <tr key={r.id} className="border-t border-gray-100 hover:bg-indigo-50/30 transition">
                <td className="p-4 text-gray-600">{r.reservation_date?.split('T')[0]}</td>
                <td className="p-4 font-medium text-gray-900">{r.customer_name}</td>
                <td className="p-4 text-gray-600">{r.plate_number} ({r.brand} {r.model})</td>
                <td className="p-4 text-gray-600">{r.start_date?.split('T')[0]}</td>
                <td className="p-4 text-gray-600">{r.end_date?.split('T')[0]}</td>
                <td className="p-4">{statusBadge(r.reservation_status)}</td>
                <td className="p-4 text-gray-600">{r.rental_date?.split('T')[0] || '-'}</td>
                <td className="p-4">{statusBadge(r.rental_status)}</td>
                <td className="p-4 text-gray-600 font-medium">{r.return_fee ? Number(r.return_fee).toLocaleString() : '-'}</td>
                <td className="p-4">
                  <div className="flex gap-1 flex-wrap">
                    {r.reservation_status === 'pending' && (
                      <>
                        <button onClick={() => action(r.id, 'confirm')} className="text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-lg transition cursor-pointer">Confirm</button>
                        <button onClick={() => action(r.id, 'cancel')} className="text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-lg transition cursor-pointer">Cancel</button>
                      </>
                    )}
                    {r.reservation_status === 'confirmed' && r.rental_status === 'reserved' && (
                      <>
                        <button onClick={() => action(r.id, 'start')} className="text-xs font-medium bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 px-2.5 py-1 rounded-lg transition cursor-pointer">Start Rental</button>
                        <button onClick={() => action(r.id, 'cancel')} className="text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-lg transition cursor-pointer">Cancel</button>
                      </>
                    )}
                    {r.rental_status === 'active' && (
                      <button onClick={() => {
                        const fee = prompt('Return fee (optional):')
                        api.put(`/reservations/${r.id}/complete`, { return_fee: fee || null }).then(fetchAll)
                      }} className="text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition cursor-pointer">Complete</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
              {reservations.filter((r) =>
                [r.customer_name, r.plate_number, r.brand, r.model].some((f) =>
                  f?.toLowerCase().includes(search.toLowerCase())
                )
              ).length === 0 && (
              <tr><td colSpan="10" className="p-8 text-center text-gray-400">No reservations found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Reservations
