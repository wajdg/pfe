import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import { fetchCars, createCar, updateCar, uploadPhotosFolder } from '../../services/cars'

export default function CarsAdmin(){
  const navigate = useNavigate()
  const [cars, setCars] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [newCar, setNewCar] = useState({ marque:'', modele:'', prix:'', description:'', images:[], year:'', fuel_type:'', transmission:'', horsepower:'' })
  const [createError, setCreateError] = useState('')

  useEffect(()=>{
    if(!localStorage.getItem('token')){
      navigate('/backoffice/login')
      return
    }
    fetchCars().then(data=> setCars(data)).catch(()=>{})
  },[navigate])

  const remove = async (id)=>{
    if(!confirm('Delete car?')) return
    try{ await api.delete(`/api/cars/${id}`); setCars(cs=>cs.filter(c=>c.id!==id)) }catch(e){ setCars(cs=>cs.filter(c=>c.id!==id)) }
  }

  const submitNewCar = async () => {
    setCreateError('')
    if(!newCar.marque || !newCar.modele || !newCar.prix || !newCar.description) {
      return setCreateError('Brand, model, price, and description are required.')
    }

    try {
      const created = await createCar({
        marque: newCar.marque,
        modele: newCar.modele,
        prix: Number(newCar.prix),
        description: newCar.description,
        images: newCar.images.filter(Boolean),
        year: newCar.year ? Number(newCar.year) : undefined,
        fuel_type: newCar.fuel_type,
        transmission: newCar.transmission,
        horsepower: newCar.horsepower ? Number(newCar.horsepower) : undefined,
      })
      setCars(cs=>[created, ...cs])
      setShowCreate(false)
      setNewCar({ marque:'', modele:'', prix:'', description:'', images:[], year:'', fuel_type:'', transmission:'', horsepower:'' })
    } catch (e) {
      setCreateError('Could not create car. Check your data and try again.')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Cars Management</h1>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button className="bg-red-600 text-white px-3 py-2 rounded" onClick={()=>setShowCreate(prev=>!prev)}>{showCreate ? 'Cancel' : 'Add Car'}</button>
        <span className="text-sm text-gray-600">You can add a photos folder for each car once created.</span>
      </div>

      {showCreate ? (
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Create New Car</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <input value={newCar.marque} onChange={e=>setNewCar({...newCar, marque:e.target.value})} placeholder="Brand" className="border rounded px-3 py-2" />
            <input value={newCar.modele} onChange={e=>setNewCar({...newCar, modele:e.target.value})} placeholder="Model" className="border rounded px-3 py-2" />
            <input value={newCar.prix} onChange={e=>setNewCar({...newCar, prix:e.target.value})} placeholder="Price" type="number" className="border rounded px-3 py-2" />
            <input value={newCar.year} onChange={e=>setNewCar({...newCar, year:e.target.value})} placeholder="Year" type="number" className="border rounded px-3 py-2" />
            <input value={newCar.fuel_type} onChange={e=>setNewCar({...newCar, fuel_type:e.target.value})} placeholder="Fuel type" className="border rounded px-3 py-2" />
            <input value={newCar.transmission} onChange={e=>setNewCar({...newCar, transmission:e.target.value})} placeholder="Transmission" className="border rounded px-3 py-2" />
            <input value={newCar.horsepower} onChange={e=>setNewCar({...newCar, horsepower:e.target.value})} placeholder="Horsepower" type="number" className="border rounded px-3 py-2" />
            <input value={newCar.images.join(', ')} onChange={e=>setNewCar({...newCar, images:e.target.value.split(',').map(i=>i.trim())})} placeholder="Image URLs (comma separated)" className="border rounded px-3 py-2 col-span-2" />
            <textarea value={newCar.description} onChange={e=>setNewCar({...newCar, description:e.target.value})} placeholder="Description" className="border rounded px-3 py-2 col-span-2" rows={4} />
          </div>
          {createError && <div className="mt-3 text-sm text-red-600">{createError}</div>}
          <div className="mt-4">
            <button className="bg-red-600 text-white px-4 py-2 rounded" onClick={submitNewCar}>Create Car</button>
          </div>
        </div>
      ) : null}

      <div className="grid md:grid-cols-3 gap-4">
        {cars.map(c=> (
          <AdminCarCard key={c.id} car={c} onDelete={remove} onUploaded={(updated)=> setCars(cs=> cs.map(x=> x.id===updated.id ? updated : x))} />
        ))}
      </div>
    </div>
  )
}

function AdminCarCard({ car, onDelete, onUploaded }){
  const [photosFiles, setPhotosFiles] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState({
    marque: car.marque,
    modele: car.modele,
    prix: car.prix,
    description: car.description,
    images: Array.isArray(car.images) ? car.images.join(', ') : (car.images || '').toString(),
    year: car.year || '',
    fuel_type: car.fuel_type || '',
    transmission: car.transmission || '',
    horsepower: car.horsepower || '',
  })

  const doUploadPhotosFolder = async ()=>{
    if(!photosFiles || photosFiles.length === 0) return alert('Choose a photos folder')
    setUploading(true); setProgress(0)
    try{
      const form = new FormData()
      // photosFiles is a FileList or array
      Array.from(photosFiles).forEach((f,i)=> form.append('photos', f))
      const res = await uploadPhotosFolder(car.id, form, (e)=> setProgress(Math.round((e.loaded/e.total)*100)))
      onUploaded(res)
    }catch(e){ console.error(e); alert('Upload failed') }
    finally{ setUploading(false); setProgress(0); setPhotosFiles(null) }
  }

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
      <h4 className="font-semibold text-slate-950">{car.marque} {car.modele}</h4>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link to={`/backoffice/cars/${car.id}/3d-generation`} className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-xl transition hover:bg-slate-800">
          Generate 3D
        </Link>
        <button type="button" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition hover:border-slate-300 hover:bg-slate-50" onClick={()=>setEditing(prev=>!prev)}>
          {editing ? 'Cancel Edit' : 'Edit'}
        </button>
        <button type="button" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700" onClick={()=>onDelete(car.id)}>
          Delete
        </button>
      </div>

      {editing && (
        <div className="mt-3 rounded border p-3 bg-white">
          <div className="grid gap-3 md:grid-cols-2">
            <input value={editData.marque} onChange={e=>setEditData({...editData, marque:e.target.value})} placeholder="Brand" className="border rounded px-3 py-2" />
            <input value={editData.modele} onChange={e=>setEditData({...editData, modele:e.target.value})} placeholder="Model" className="border rounded px-3 py-2" />
            <input value={editData.prix} onChange={e=>setEditData({...editData, prix:e.target.value})} placeholder="Price" type="number" className="border rounded px-3 py-2" />
            <input value={editData.year} onChange={e=>setEditData({...editData, year:e.target.value})} placeholder="Year" type="number" className="border rounded px-3 py-2" />
            <input value={editData.fuel_type} onChange={e=>setEditData({...editData, fuel_type:e.target.value})} placeholder="Fuel type" className="border rounded px-3 py-2" />
            <input value={editData.transmission} onChange={e=>setEditData({...editData, transmission:e.target.value})} placeholder="Transmission" className="border rounded px-3 py-2" />
            <input value={editData.horsepower} onChange={e=>setEditData({...editData, horsepower:e.target.value})} placeholder="Horsepower" type="number" className="border rounded px-3 py-2" />
            <input value={editData.images} onChange={e=>setEditData({...editData, images:e.target.value})} placeholder="Image URLs (comma separated)" className="border rounded px-3 py-2 col-span-2" />
            <textarea value={editData.description} onChange={e=>setEditData({...editData, description:e.target.value})} placeholder="Description" className="border rounded px-3 py-2 col-span-2" rows={3} />
          </div>
          <div className="mt-3 flex gap-2">
            <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={async ()=>{
              try{
                const payload = {
                  marque: editData.marque,
                  modele: editData.modele,
                  prix: Number(editData.prix),
                  description: editData.description,
                  images: editData.images.split(',').map(s=>s.trim()).filter(Boolean),
                  year: editData.year ? Number(editData.year) : undefined,
                  fuel_type: editData.fuel_type || undefined,
                  transmission: editData.transmission || undefined,
                  horsepower: editData.horsepower ? Number(editData.horsepower) : undefined,
                }
                const updated = await updateCar(car.id, payload)
                onUploaded(updated)
                setEditing(false)
              }catch(e){ console.error(e); alert('Update failed') }
            }}>Save</button>
            <button className="bg-gray-200 px-3 py-1 rounded" onClick={()=>setEditing(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-3">
        <label className="block text-sm font-medium">Add Photos Folder or choose multiple files</label>
        <input type="file" webkitdirectory="true" directory="true" multiple onChange={e=> setPhotosFiles(e.target.files)} />
        <div className="mt-2 text-xs text-slate-500">Choose a folder if supported, or select many image files manually.</div>
        <div className="mt-2 flex gap-2">
          <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={doUploadPhotosFolder} disabled={uploading}>Upload Photos</button>
          {uploading && <div className="text-sm">{progress}%</div>}
        </div>
        {car.photos_folder && <div className="text-xs text-gray-600 mt-1">Current folder: {car.photos_folder}</div>}
      </div>
    </div>
  )
}
