import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useLocation, useParams } from 'react-router-dom'

const allowedStatuses = [
  { value: '', label: 'Select a car or navigate from car page' },
]

export default function Quote(){
  const location = useLocation()
  const params = useParams()
  const routeCarId = params.carId ? Number(params.carId) : ''
  const preselectedCarId = location.state?.carId ? Number(location.state.carId) : routeCarId
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState({ fullName:'', email:'', phone:'', carId: preselectedCarId, desiredColor:'', desiredOptions:'', message:'', city:'' })
  const [cars, setCars] = useState([])
  const [showSummary, setShowSummary] = useState(false)

  useEffect(()=>{
    api.get('/api/cars').then(r=>setCars(r.data)).catch(()=>{})
  },[])

  useEffect(() => {
    if (routeCarId && !data.carId) {
      setData(prev => ({ ...prev, carId: routeCarId }))
    }
  }, [routeCarId, data.carId])

  const submit = async ()=>{
    setError('')
    setMessage('')
    if(!data.fullName || !data.email) return setError('Please provide a valid name and email.')
    if(!data.carId) return setError('Please select a car.')

    setLoading(true)
    try{
      const response = await api.post('/api/quotes', {
        client_nom: data.fullName,
        email: data.email,
        telephone: data.phone,
        voiture_id: data.carId,
        message: data.message,
      })
      const emailWasSent = response?.data?.email_sent
      if(emailWasSent){
        setMessage('Quote submitted successfully. Confirmation email sent.')
      } else {
        setMessage('Quote submitted successfully. Email confirmation is not configured or failed.')
      }
      setShowSummary(false)
      setData({ fullName:'', email:'', phone:'', carId: preselectedCarId, desiredColor:'', desiredOptions:'', message:'', city:'' })
    }catch(e){
      const apiMessage = e?.response?.data?.detail || e?.response?.data?.message
      setError(apiMessage || 'Unable to submit your request. Please try again later.')
      console.error('Quote submission failed:', e)
    } finally {
      setLoading(false)
    }
  }

  const selectedCar = cars.find(car => car.id === data.carId)
  const selectedCarName = selectedCar ? `${selectedCar.marque || selectedCar.brand} ${selectedCar.modele || selectedCar.model}` : (location.state?.marque && location.state?.modele ? `${location.state.marque} ${location.state.modele}` : '')

  return (
    <div className="container py-28 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
        <h1 className="text-3xl font-bold mb-4">Request a Quote</h1>
        <p className="text-sm text-slate-500 mb-6">Fill the form below and our team will reply as soon as possible.</p>

        {message ? <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-4 text-emerald-800">{message}</div> : null}
        {error ? <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-red-800">{error}</div> : null}

        <form onSubmit={e=>{ e.preventDefault(); setShowSummary(true); }} className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Full name</span>
              <input value={data.fullName} onChange={e=>setData({...data,fullName:e.target.value})} className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900" />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input value={data.email} onChange={e=>setData({...data,email:e.target.value})} type="email" className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900" />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Phone</span>
              <input value={data.phone} onChange={e=>setData({...data,phone:e.target.value})} className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900" />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">City</span>
              <input value={data.city} onChange={e=>setData({...data,city:e.target.value})} className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900" />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Selected car</span>
            <select value={data.carId} onChange={e=>setData({...data,carId: e.target.value ? Number(e.target.value) : ''})} className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900">
              <option value="">-- Select car --</option>
              {cars.map(c=> <option key={c.id} value={c.id}>{c.marque || c.brand} {c.modele || c.model}</option>)}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Message</span>
            <textarea value={data.message} onChange={e=>setData({...data,message:e.target.value})} rows={5} className="w-full border border-slate-300 rounded-2xl px-4 py-3 text-slate-900" />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button type="submit" className="inline-flex items-center justify-center rounded-2xl bg-red-600 px-6 py-3 text-white font-semibold hover:bg-red-700">Review request</button>
            {selectedCarName ? (
              <span className="text-sm text-slate-500">Selected car: <strong>{selectedCarName}</strong></span>
            ) : null}
          </div>
        </form>

        {showSummary ? (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-xl font-semibold mb-4">Confirm your quote</h2>
            <div className="grid gap-3">
              <div><strong>Name:</strong> {data.fullName}</div>
              <div><strong>Email:</strong> {data.email}</div>
              <div><strong>Phone:</strong> {data.phone || 'Not provided'}</div>
              <div><strong>City:</strong> {data.city || 'Not provided'}</div>
              <div><strong>Car:</strong> {selectedCarName || 'Not selected'}</div>
              <div><strong>Message:</strong> {data.message || 'No additional message'}</div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={()=>setShowSummary(false)} className="rounded-2xl border border-slate-300 px-5 py-3">Edit</button>
              <button type="button" onClick={submit} disabled={loading} className="rounded-2xl bg-red-600 px-5 py-3 text-white hover:bg-red-700 disabled:opacity-60">{loading ? 'Submitting...' : 'Submit Quote'}</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
