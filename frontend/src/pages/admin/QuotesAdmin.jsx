import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'

const statusBadge = (status) => {
  const classes = {
    New: 'bg-blue-100 text-blue-800',
    'In Progress': 'bg-yellow-100 text-yellow-800',
    Completed: 'bg-emerald-100 text-emerald-800',
    Cancelled: 'bg-red-100 text-red-800',
    Replied: 'bg-slate-100 text-slate-800',
  }
  return classes[status] || 'bg-slate-100 text-slate-800'
}

export default function QuotesAdmin(){
  const navigate = useNavigate()
  const [quotes, setQuotes] = useState([])
  const [error, setError] = useState('')

  const loadQuotes = async () => {
    const url = '/api/quotes'
    console.debug('[Quote Page] fetching', url)
    try{
      const response = await api.get(url)
      console.debug('[Quote Page] quotes response', response.data)
      setQuotes(response.data)
      setError('')
    }catch(e){
      console.error('[Quote Page] quotes error', e)
      if(e?.response?.status === 401){
        navigate('/backoffice/login')
        return
      }
      setError(e?.response?.data?.detail || e?.message || 'Failed to load quotes.')
    }
  }

  useEffect(()=>{
    if(!localStorage.getItem('token')){
      navigate('/backoffice/login')
      return
    }
    loadQuotes()
  },[navigate])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Quote Requests</h1>
        <p className="text-sm text-slate-500">Manage incoming quote requests, status history, and replies.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-slate-200 shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 bg-white">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Client</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Phone</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Car ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {quotes.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">No quote requests found.</td>
              </tr>
            ) : quotes.map(q => {
              const newestStatus = q.statuses?.[q.statuses.length - 1]?.status || 'New'
              return (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="px-4 py-4 text-sm font-semibold text-slate-900">{q.client_nom}</td>
                  <td className="px-4 py-4 text-sm text-slate-500">{q.email}</td>
                  <td className="px-4 py-4 text-sm text-slate-500">{q.telephone}</td>
                  <td className="px-4 py-4 text-sm text-slate-500">{q.voiture_id}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(newestStatus)}`}>
                      {newestStatus}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right text-sm">
                    <Link className="font-semibold text-red-600 hover:text-red-700" to={`/backoffice/quotes/${q.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
