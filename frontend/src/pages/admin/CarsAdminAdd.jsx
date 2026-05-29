import React from 'react'
import { Link } from 'react-router-dom'

export default function CarsAdminAdd() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Add New Car</h1>
      <p className="text-slate-600 mb-6">This page is reserved for adding new vehicles to the inventory.</p>
      <Link to="/backoffice/cars" className="inline-flex items-center rounded-xl bg-red-600 px-5 py-3 text-white hover:bg-red-700">Back to Cars</Link>
    </div>
  )
}
