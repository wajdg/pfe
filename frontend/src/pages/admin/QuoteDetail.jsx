import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../../services/api'

const STATUS_OPTIONS = [
  'New',
  'In Progress',
  'Completed',
  'Cancelled',
]

const badgeClass = (status) => {
  switch (status) {
    case 'New': return 'bg-blue-100 text-blue-800'
    case 'In Progress': return 'bg-yellow-100 text-yellow-800'
    case 'Completed': return 'bg-emerald-100 text-emerald-800'
    case 'Cancelled': return 'bg-red-100 text-red-800'
    case 'Replied': return 'bg-slate-100 text-slate-800'
    default: return 'bg-slate-100 text-slate-800'
  }
}

export default function QuoteDetail(){
  const { id } = useParams()
  const navigate = useNavigate()
  const [quote, setQuote] = useState(null)
  const [status, setStatus] = useState('')
  const [replyMessage, setReplyMessage] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadQuote = async () => {
    try{
      const response = await api.get(`/api/quotes/${id}`)
      setQuote(response.data)
      setStatus(response.data.statuses?.slice(-1)[0]?.status || 'New')
    }catch(e){
      console.error(e)
      setError('Unable to load quote details.')
      if(e?.response?.status === 401){
        navigate('/backoffice/login')
      }
    }
  }

  useEffect(()=>{
    if(!localStorage.getItem('token')){
      navigate('/backoffice/login')
      return
    }
    loadQuote()
  }, [id, navigate])

  const updateStatus = async () => {
    if(!status) return
    setLoading(true)
    setMessage('')
    setError('')
    try{
      await api.patch(`/api/quotes/${id}/status`, { status })
      setMessage('Status updated successfully.')
      loadQuote()
    }catch(e){
      setError('Failed to update status.')
      console.error(e)
    }finally{
      setLoading(false)
    }
  }

  const sendReply = async () => {
    if(!replyMessage) return setError('Please enter a reply message.')
    setLoading(true)
    setMessage('')
    setError('')
    try{
      const response = await api.post(`/api/quotes/${id}/reply`, { message: replyMessage })
      const emailSent = response?.data?.email_sent
      setMessage(emailSent ? 'Reply sent and email delivered.' : 'Reply saved but email delivery failed.')
      setReplyMessage('')
      loadQuote()
    }catch(e){
      setError('Failed to send reply.')
      console.error(e)
    }finally{
      setLoading(false)
    }
  }

  if(!quote) return <div className="py-20 text-center text-slate-500">Loading quote details...</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quote #{quote.id}</h1>
          <p className="text-sm text-slate-500">Manage the request and reply directly to the client.</p>
        </div>
        <Link to="/backoffice/quotes" className="text-sm font-semibold text-red-600 hover:text-red-700">Back to quotes</Link>
      </div>

      {message ? <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-4 text-emerald-800">{message}</div> : null}
      {error ? <div className="rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-red-800">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Client</h2>
              <p className="mt-2 font-semibold text-slate-900">{quote.client_nom}</p>
              <p className="text-sm text-slate-500">{quote.email}</p>
              <p className="text-sm text-slate-500">{quote.telephone}</p>
            </div>
            <div>
              <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Car ID</h2>
              <p className="mt-2 font-semibold text-slate-900">{quote.voiture_id}</p>
              <p className="text-sm text-slate-500">Requested on {new Date(quote.date).toLocaleString()}</p>
            </div>
          </div>

          <div>
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Message</h2>
            <p className="mt-3 whitespace-pre-line text-slate-700">{quote.message || 'No message provided.'}</p>
          </div>

          <div>
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Status history</h2>
            <div className="mt-3 space-y-2">
              {quote.statuses?.length ? quote.statuses.map(statusItem => (
                <div key={statusItem.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span>{statusItem.status}</span>
                  <span className="text-xs text-slate-500">{new Date(statusItem.date).toLocaleString()}</span>
                </div>
              )) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500">No status history yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-3">
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Update status</h2>
            <select value={status} onChange={e=>setStatus(e.target.value)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900">
              {STATUS_OPTIONS.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <button type="button" disabled={loading} onClick={updateStatus} className="w-full rounded-2xl bg-red-600 px-4 py-3 text-white font-semibold hover:bg-red-700 disabled:opacity-60">
              {loading ? 'Saving...' : 'Save Status'}
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm uppercase tracking-[0.2em] text-slate-500">Send reply</h2>
            <textarea value={replyMessage} onChange={e=>setReplyMessage(e.target.value)} rows={6} className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="Write a reply to the client" />
            <button type="button" disabled={loading} onClick={sendReply} className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-white font-semibold hover:bg-slate-800 disabled:opacity-60">{loading ? 'Sending...' : 'Send Reply'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
