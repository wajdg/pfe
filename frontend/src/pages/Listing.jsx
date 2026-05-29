import React, { useEffect, useState } from 'react'
import CarCard from '../components/CarCard'
import SearchBar from '../components/SearchBar'
import Filters from '../components/Filters'
import api from '../services/api'

const sampleCars = new Array(12).fill(0).map((_,i)=>({
  id: i+1,
  marque: ['Tesla','Audi','BMW'][i%3],
  modele: 'Model '+(i+1),
  prix: 30000 + i*1500,
  year: 2018 + (i%6),
  fuel: ['electric','gasoline','diesel'][i%3],
  images:['/assets/placeholder-car.jpg']
}))

export default function Listing(){
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({})
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    const loadCars = async () => {
      try {
        setLoading(true)
        const response = await api.get('/api/cars?perPage=100')
        const data = Array.isArray(response.data) ? response.data : response.data.items || []
        setCars(data.length > 0 ? data : sampleCars)
      } catch (error) {
        console.error('Failed to load cars:', error)
        setCars(sampleCars)
      } finally {
        setLoading(false)
      }
    }
    loadCars()
  },[])

  const visible = cars.filter(c => {
    const brand = c.marque || c.brand || ''
    const model = c.modele || c.model || ''
    return (brand + ' ' + model).toLowerCase().includes(query.toLowerCase())
  })

  if(loading) return <div className="container py-28 text-center">Loading cars...</div>

  return (
    <div className="container py-28 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Available Cars</h1>
      <SearchBar value={query} onChange={setQuery} />
      <Filters filters={filters} onChange={setFilters} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {visible.map(c => <CarCard key={c.id} car={c} />)}
      </div>
    </div>
  )
}
