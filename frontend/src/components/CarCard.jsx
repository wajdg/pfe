import React from 'react'
import { Link } from 'react-router-dom'
import { buildImageUrl } from '../lib/api'

import fallbackImage from '../assets/IONIQ6.jpg'

export default function CarCard({ car }) {
  if (!car) return null

  const brand = car.marque || car.brand || 'Hyundai'
  const model = car.modele || car.model || 'Model'
  const price = car.prix || car.price
  const year = car.year || '—'
  const fuel = car.fuel_type || car.fuel || '—'
  const transmission = car.transmission || 'Automatic'

  const imageSource = Array.isArray(car.images)
    ? car.images[0]
    : car.images || car.image

  const image =
    typeof imageSource === 'string' && imageSource.startsWith('/uploads')
      ? buildImageUrl(imageSource)
      : imageSource || fallbackImage

  const has3D =
    car.exterior_model_path ||
    car.interior_model_path ||
    car.full_model_path ||
    car.fichier_3d

  return (
    <Link
      to={`/cars/${car.id}`}
      className="group block overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className="relative h-72 overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={`${brand} ${model}`}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fallbackImage
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-black/80 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white">
            {brand}
          </span>

          {has3D && (
            <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white">
              3D Available
            </span>
          )}
        </div>

        <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
          {year}
        </div>
      </div>

      <div className="space-y-3 p-6">
        <h3 className="text-xl font-semibold text-slate-950">
          {brand} {model}
        </h3>

        <p className="text-sm text-slate-500">
          {fuel} • {transmission}
        </p>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-slate-500">Premium model</span>

          <span className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
            ${price?.toLocaleString() || 'N/A'}
          </span>
        </div>
      </div>
    </Link>
  )
}