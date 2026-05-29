import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'

export default function LandingAdmin(){
  const navigate = useNavigate()
  const [hero, setHero] = useState({ title:'', subtitle:'', background_image:'', button_text:'', seo_title:'', meta_description:'' })
  const [status, setStatus] = useState('')

  useEffect(() => {
    if(!localStorage.getItem('token')){
      navigate('/backoffice/login')
      return
    }
    api.get('/api/landing').then(r => setHero(r.data)).catch(() => {})
  }, [navigate])

  const save = async () => {
    setStatus('')
    try {
      await api.put('/api/landing/hero', hero)
      setStatus('Saved successfully')
    } catch (e) {
      setStatus('Failed to save landing hero settings')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Landing Page Hero</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <input value={hero.title} onChange={e=>setHero({...hero,title:e.target.value})} placeholder="Hero title" className="border rounded px-3 py-2" />
        <input value={hero.subtitle} onChange={e=>setHero({...hero,subtitle:e.target.value})} placeholder="Hero subtitle" className="border rounded px-3 py-2" />
        <input value={hero.background_image} onChange={e=>setHero({...hero,background_image:e.target.value})} placeholder="Background image URL" className="border rounded px-3 py-2 col-span-2" />
        <input value={hero.button_text} onChange={e=>setHero({...hero,button_text:e.target.value})} placeholder="Button text" className="border rounded px-3 py-2" />
        <input value={hero.seo_title} onChange={e=>setHero({...hero,seo_title:e.target.value})} placeholder="SEO title" className="border rounded px-3 py-2" />
        <textarea value={hero.meta_description} onChange={e=>setHero({...hero,meta_description:e.target.value})} placeholder="Meta description" className="border rounded px-3 py-2 col-span-2" rows={4} />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button onClick={save} className="bg-red-600 text-white px-4 py-2 rounded">Save</button>
        {status && <span className="text-sm text-gray-700">{status}</span>}
      </div>
    </div>
  )
}
