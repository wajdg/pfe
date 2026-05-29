import React from 'react'
import { useParams, Link } from 'react-router-dom'

export default function CarsAdminEdit() {
  const { id } = useParams()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Edit Car {id}</h1>
      <p className="text-slate-600 mb-6">Edit details and media for the selected vehicle.</p>
      <Link to="/backoffice/cars" className="inline-flex items-center rounded-xl bg-red-600 px-5 py-3 text-white hover:bg-red-700">Back to Cars</Link>
    </div>
  )
}
