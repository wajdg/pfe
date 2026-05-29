import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import { buildImageUrl, API_BASE_URL } from '../lib/api'
import ThreeViewer from '../components/ThreeViewer'

const FALLBACK_IMAGE = '/assets/IONIQ6.jpg'

export default function Details() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('model')

  useEffect(() => {
    const loadCar = async () => {
      try {
        setLoading(true)
        const response = await api.get(`/api/cars/${id}`)
        setCar(response.data)
      } catch (error) {
        console.error(error)
        setCar(null)
      } finally {
        setLoading(false)
      }
    }

    loadCar()
  }, [id])

  if (loading) return <div className="py-20 text-center text-slate-500">Loading...</div>
  if (!car) return <div className="py-20 text-center text-red-600">Car not found</div>

  const brand = car.marque || car.brand || 'Hyundai'
  const model = car.modele || car.model || 'Model'
  const price = car.prix || car.price

  const images = Array.isArray(car.images)
    ? car.images
    : car.images
      ? [car.images]
      : car.image
        ? [car.image]
        : []

  const buildModelUrl = (path) => {
    if (!path) return null
    if (path.startsWith('http')) return path
    return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  }

  const exteriorModel = buildModelUrl(car.exterior_model_path || car.fichier_3d)
  const interiorModel = buildModelUrl(car.interior_model_path)
  const primaryImage = buildImageUrl(images[0]) || FALLBACK_IMAGE

  const requestQuote = () => {
    navigate(`/quote/${car.id}`, {
      state: {
        carId: car.id,
        marque: car.marque,
        modele: car.modele,
      },
    })
  }

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <section className="relative min-h-[calc(100vh-72px)] w-full bg-white">
        <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-7xl flex-col px-6 pb-10 pt-8">
          <h1 className="text-center text-3xl font-light uppercase tracking-[0.12em] text-slate-800 sm:text-4xl">
            Your {brand} {model}
          </h1>

          <div className="mt-8 flex flex-1 items-center justify-center">
            <div className="h-[420px] w-full sm:h-[520px] lg:h-[620px]">
              {exteriorModel ? (
                <ThreeViewer modelUrl={exteriorModel} height="100%" />
              ) : (
                <img
                  src={primaryImage}
                  alt={`${brand} ${model}`}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = FALLBACK_IMAGE
                  }}
                />
              )}
            </div>
          </div>

          <div className="mx-auto mt-8 w-full max-w-3xl">
            <div className="flex justify-center gap-8 border-b border-slate-200">
              {[
                ['model', 'Modèle'],
                ['colors', 'Couleurs'],
                ['interior', 'Sellerie'],
                ['photos', 'Photos'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`pb-4 text-sm font-semibold transition ${
                    activeTab === key
                      ? 'border-b-4 border-slate-950 text-slate-950'
                      : 'text-slate-500 hover:text-slate-950'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-8">
              {activeTab === 'model' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-300 p-4 text-center">
                    <img src={primaryImage} alt="Base" className="mx-auto h-20 object-contain" />
                    <p className="mt-3 text-sm text-slate-600">Base</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4 text-center">
                    <img src={primaryImage} alt="Sport" className="mx-auto h-20 object-contain" />
                    <p className="mt-3 text-sm text-slate-600">Sport</p>
                  </div>
                </div>
              )}

              {activeTab === 'colors' && (
                <div className="flex flex-wrap justify-center gap-5">
                  {['#f8fafc', '#111827', '#ef4444', '#334155', '#1e3a8a'].map((color) => (
                    <button
                      key={color}
                      className="h-14 w-14 rounded-full border-4 border-white shadow-lg ring-1 ring-slate-200"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              )}

              {activeTab === 'interior' && (
                interiorModel ? (
                  <ThreeViewer modelUrl={interiorModel} height="420px" />
                ) : (
                  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-500">
                    Interior model not generated yet.
                  </div>
                )
              )}

              {activeTab === 'photos' && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {images.length > 0 ? (
                    images.map((img, idx) => (
                      <img
                        key={idx}
                        src={buildImageUrl(img) || FALLBACK_IMAGE}
                        alt={`Car ${idx + 1}`}
                        className="h-48 w-full rounded-2xl object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = FALLBACK_IMAGE
                        }}
                      />
                    ))
                  ) : (
                    <p className="col-span-full text-center text-slate-500">No photos available.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-16 lg:grid-cols-[1fr_0.7fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-red-600">
            Luxury Details
          </p>

          <h2 className="mt-4 text-4xl font-bold">
            {brand} <span className="text-red-600">{model}</span>
          </h2>

          <p className="mt-5 max-w-2xl text-slate-600">
            {car.description ||
              'Premium driving experience with refined engineering, comfort, and modern design.'}
          </p>

          <button
            onClick={requestQuote}
            className="mt-8 rounded-full bg-red-600 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white hover:bg-red-500"
          >
            Request Quote
          </button>
        </div>

        <div className="rounded-[32px] bg-slate-950 p-8 text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
            Starting From
          </p>
          <p className="mt-4 text-4xl font-bold text-red-400">
            ${price?.toLocaleString() || 'N/A'}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ['Year', car.year || 'N/A'],
              ['Fuel', car.fuel_type || car.fuel || 'N/A'],
              ['Transmission', car.transmission || 'N/A'],
              ['Horsepower', car.horsepower || 'N/A'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-white/5 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{label}</p>
                <p className="mt-2 font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}