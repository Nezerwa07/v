import { useState } from 'react'
import api from '../../api'

function Report() {
  const [data, setData] = useState([])
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')

  const fetchReport = async () => {
    if (!dateFrom || !dateTo) {
      setError('Please select both From and To dates')
      return
    }
    setError('')
    const params = { from: dateFrom, to: dateTo }
    const { data } = await api.get('/report', { params })
    setData(data)
    setLoaded(true)
  }

  const filtered = data.filter((r) =>
    [r.full_name, r.national_id, r.plate_number, r.brand, r.model, r.vehicle_type].some((f) =>
      f?.toLowerCase().includes(search.toLowerCase())
    )
  )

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

  const printReport = () => {
    const win = window.open('', '_blank')
    win.document.write(`
      <html>
      <head>
        <title>VRS Report ${dateFrom} to ${dateTo}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
          h2 { text-align: center; margin-bottom: 5px; color: #1f2937; }
          .date-range { text-align: center; color: #6b7280; margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #f3f4f6; text-align: left; padding: 8px; border: 1px solid #d1d5db; font-size: 11px; text-transform: uppercase; color: #6b7280; }
          td { padding: 6px 8px; border: 1px solid #d1d5db; color: #374151; }
          tr:nth-child(even) { background: #f9fafb; }
          .status { padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 600; }
        </style>
      </head>
      <body>
        <h2>Vehicle Rental System - Customer Vehicle Report</h2>
        <div class="date-range">${dateFrom} to ${dateTo}</div>
        <table>
          <thead>
            <tr>
              <th colspan="5">Customer</th>
              <th colspan="4">Vehicle</th>
              <th colspan="6">Reservation / Rental</th>
            </tr>
            <tr>
              <th>Name</th><th>National ID</th><th>Phone</th><th>Email</th><th>Address</th>
              <th>Plate</th><th>Brand</th><th>Model</th><th>Type</th>
              <th>Res Date</th><th>Period</th><th>Res Status</th><th>Rental Date</th><th>Rental Status</th><th>Return Fee</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((r) => `
              <tr>
                <td>${r.full_name}</td>
                <td>${r.national_id}</td>
                <td>${r.phone}</td>
                <td>${r.email || '-'}</td>
                <td>${r.address || '-'}</td>
                <td>${r.plate_number}</td>
                <td>${r.brand}</td>
                <td>${r.model}</td>
                <td>${r.vehicle_type}</td>
                <td>${r.reservation_date?.split('T')[0]}</td>
                <td>${r.start_date?.split('T')[0]} → ${r.end_date?.split('T')[0]}</td>
                <td>${r.reservation_status}</td>
                <td>${r.rental_date?.split('T')[0] || '-'}</td>
                <td>${r.rental_status}</td>
                <td>${r.return_fee ? Number(r.return_fee).toLocaleString() : '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 300)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Customer Vehicle Report</h2>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-6 flex items-end gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">From Date</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">To Date</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />
        </div>
        <div className="flex flex-col gap-1">
          <button onClick={fetchReport}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 cursor-pointer">
            Generate Report
          </button>
          {error && <p className="text-red-500 text-xs">{error}</p>}
        </div>
        {loaded && (
          <button onClick={printReport}
            className="bg-gradient-to-r from-emerald-600 to-green-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-emerald-500/20 hover:from-emerald-700 hover:to-green-700 transition-all duration-200 cursor-pointer">
            Print Report
          </button>
        )}
      </div>

      {loaded && (
        <>
          <div className="relative mb-5">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input type="text" placeholder="Search report..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400" />
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
                  <th className="p-4 text-left font-semibold" colSpan="5">Customer</th>
                  <th className="p-4 text-left font-semibold" colSpan="4">Vehicle</th>
                  <th className="p-4 text-left font-semibold" colSpan="6">Reservation / Rental</th>
                </tr>
                <tr className="bg-gray-100/50">
                  <th className="p-4 text-left font-semibold">Name</th>
                  <th className="p-4 text-left font-semibold">National ID</th>
                  <th className="p-4 text-left font-semibold">Phone</th>
                  <th className="p-4 text-left font-semibold">Email</th>
                  <th className="p-4 text-left font-semibold">Address</th>
                  <th className="p-4 text-left font-semibold">Plate</th>
                  <th className="p-4 text-left font-semibold">Brand</th>
                  <th className="p-4 text-left font-semibold">Model</th>
                  <th className="p-4 text-left font-semibold">Type</th>
                  <th className="p-4 text-left font-semibold">Res Date</th>
                  <th className="p-4 text-left font-semibold">Period</th>
                  <th className="p-4 text-left font-semibold">Res Status</th>
                  <th className="p-4 text-left font-semibold">Rental Date</th>
                  <th className="p-4 text-left font-semibold">Rental Status</th>
                  <th className="p-4 text-left font-semibold">Return Fee</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.reservation_id} className="border-t border-gray-100 hover:bg-indigo-50/30 transition">
                    <td className="p-4 font-medium text-gray-900">{r.full_name}</td>
                    <td className="p-4 text-gray-600">{r.national_id}</td>
                    <td className="p-4 text-gray-600">{r.phone}</td>
                    <td className="p-4 text-gray-600">{r.email || '-'}</td>
                    <td className="p-4 text-gray-600">{r.address || '-'}</td>
                    <td className="p-4 text-gray-600">{r.plate_number}</td>
                    <td className="p-4 text-gray-600">{r.brand}</td>
                    <td className="p-4 text-gray-600">{r.model}</td>
                    <td className="p-4 text-gray-600">{r.vehicle_type}</td>
                    <td className="p-4 text-gray-600">{r.reservation_date?.split('T')[0]}</td>
                    <td className="p-4 text-gray-600 whitespace-nowrap">{r.start_date?.split('T')[0]} → {r.end_date?.split('T')[0]}</td>
                    <td className="p-4">{statusBadge(r.reservation_status)}</td>
                    <td className="p-4 text-gray-600">{r.rental_date?.split('T')[0] || '-'}</td>
                    <td className="p-4">{statusBadge(r.rental_status)}</td>
                    <td className="p-4 text-gray-600 font-medium">{r.return_fee ? Number(r.return_fee).toLocaleString() : '-'}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="15" className="p-8 text-center text-gray-400">No records found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default Report
