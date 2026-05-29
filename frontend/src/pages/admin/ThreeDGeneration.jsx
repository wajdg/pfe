import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import ThreeDViewer from '../../components/ThreeViewer'
import { API_BASE_URL } from '../../lib/api'
import { setAuthToken } from '../../services/auth'

const initialStatus = {
  exterior: { status: 'not_started', message: '', task_id: '', model_path: null },
  interior: { status: 'not_started', message: '', task_id: '', model_path: null },
}

const MODEL_TYPES = ['exterior', 'interior']

export default function ThreeDGeneration() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState(initialStatus)
  const [processing, setProcessing] = useState(false)
  const [selectedVariant, setSelectedVariant] = useState('exterior')

  const ensureAuth = () => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/backoffice/login')
      return false
    }

    setAuthToken(token)
    return true
  }

  const modelUrl = (path) => {
    if (!path) return null
    if (path.startsWith('http')) return path

    const cleanPath = path.startsWith('/') ? path : `/${path}`
    return `${API_BASE_URL}${cleanPath}`
  }

  const isBadDemoModel = (path) => {
    if (!path) return false
    return path.includes('mercedes-a.glb') || path.includes('audi-a3.glb')
  }

  const normalizeStatus = (data) => ({
    ...initialStatus,
    ...(data || {}),
  })

  const updateProcessing = (data) => {
    const safe = data || {}
    setProcessing(
      Object.values(safe).some((item) => item?.status === 'processing')
    )
  }

  const loadData = async () => {
    try {
      setError('')

      if (!ensureAuth()) return

      const carResponse = await api.get(`/api/cars/${id}`)
      setCar(carResponse.data)

      const statusResponse = await api.get(`/api/cars/${id}/reconstruction/bayon/status`)
      const safeStatus = normalizeStatus(statusResponse.data)

      setStatus(safeStatus)
      updateProcessing(safeStatus)
    } catch (err) {
      console.error('[3DGeneration] load error:', err)
      setError(err?.response?.data?.detail || err?.message || 'Failed to load 3D generation page.')
    } finally {
      setLoading(false)
    }
  }

  const refreshStatus = async () => {
    try {
      const statusResponse = await api.get(`/api/cars/${id}/reconstruction/bayon/status`)
      const safeStatus = normalizeStatus(statusResponse.data)

      setStatus(safeStatus)
      updateProcessing(safeStatus)
    } catch (err) {
      console.error('[3DGeneration] status error:', err)
      setError(err?.response?.data?.detail || err?.message || 'Failed to refresh status.')
      setProcessing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  useEffect(() => {
    if (!processing) return

    const interval = setInterval(() => {
      refreshStatus()
    }, 5000)

    return () => clearInterval(interval)
  }, [processing, id])

  const handleGenerate = async (type) => {
    try {
      setError('')

      if (!ensureAuth()) return

      setProcessing(true)

      setStatus((prev) => ({
        ...prev,
        [type]: {
          ...(prev[type] || initialStatus[type]),
          status: 'processing',
          message: 'Generation request sent...',
        },
      }))

      await api.post(`/api/cars/${id}/reconstruction/generate-from-existing-photos`, {
        generation_type: type,
      })

      await refreshStatus()
    } catch (err) {
      console.error('[3DGeneration] generate error:', err)
      setError(err?.response?.data?.detail || err?.message || 'Failed to start generation.')
      setProcessing(false)
    }
  }

  const handleReset = async () => {
    try {
      setError('')

      if (!ensureAuth()) return

      await api.post(`/api/cars/${id}/reconstruction/reset`)
      await refreshStatus()
    } catch (err) {
      console.error('[3DGeneration] reset error:', err)
      setError(err?.response?.data?.detail || err?.message || 'Failed to reset.')
    }
  }

  const getModelPath = (variant) => {
    if (status[variant]?.model_path) return status[variant].model_path
    if (variant === 'exterior') return car?.fichier_3d || null
    return null
  }

  const badgeClass = (st) => {
    if (st === 'completed') return 'bg-emerald-200 text-emerald-800'
    if (st === 'processing') return 'bg-blue-200 text-blue-800'
    if (st === 'failed') return 'bg-red-200 text-red-800'
    return 'bg-slate-200 text-slate-700'
  }

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading 3D generation page...</div>
  }

  if (!car) {
    return (
      <div className="py-20 text-center text-red-600">
        Car not found or failed to load.
        {error && <p className="mt-3 text-sm">{error}</p>}
      </div>
    )
  }

  const carName = `${car.marque} ${car.modele}`
  const selectedModelPath = getModelPath(selectedVariant)

  const finalModelUrl =
    selectedModelPath && !isBadDemoModel(selectedModelPath)
      ? modelUrl(selectedModelPath)
      : null

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{carName} — 3D Generation</h1>
          <p className="text-slate-500">Generate exterior/interior 3D models using Meshy.</p>
        </div>

        <Link to="/backoffice/cars" className="text-sm font-semibold text-red-600 hover:text-red-700">
          Back to Cars
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-3">Car Information</h2>

        <div className="grid gap-3 md:grid-cols-2">
          <p><strong>ID:</strong> {car.id}</p>
          <p><strong>Car:</strong> {carName}</p>
          <p>
            <strong>Current 3D file:</strong>{' '}
            <code className="bg-slate-100 px-2 py-1 rounded">
              {car.fichier_3d || 'None'}
            </code>
          </p>
          <p>
            <strong>Images:</strong> {Array.isArray(car.images) ? car.images.length : 0}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Start Reconstruction</h2>

        <div className="flex flex-wrap gap-3">
          {MODEL_TYPES.map((type) => {
            const st = status[type]?.status || 'not_started'

            return (
              <button
                key={type}
                onClick={() => handleGenerate(type)}
                disabled={processing || st === 'processing'}
                className="rounded-2xl bg-red-600 px-5 py-3 text-white font-semibold hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {st === 'processing'
                  ? `Generating ${type}...`
                  : `Generate ${type.charAt(0).toUpperCase() + type.slice(1)}`}
              </button>
            )
          })}

          <button
            onClick={refreshStatus}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-white font-semibold hover:bg-slate-800"
          >
            Refresh Status
          </button>

          <button
            onClick={handleReset}
            className="rounded-2xl bg-slate-100 px-5 py-3 text-slate-700 font-semibold hover:bg-slate-200"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {MODEL_TYPES.map((type) => {
          const st = status[type] || initialStatus[type]
          const path = getModelPath(type)

          return (
            <div key={type} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-3 capitalize">{type} Status</h2>

              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase ${badgeClass(st.status)}`}>
                {st.status || 'not_started'}
              </span>

              {st.message && (
                <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
                  {st.message}
                </div>
              )}

              {st.task_id && (
                <div className="mt-3">
                  <p className="text-xs text-slate-500">Task ID:</p>
                  <code className="text-xs bg-slate-100 px-2 py-1 rounded break-all">
                    {st.task_id}
                  </code>
                </div>
              )}

              {path && (
                <div className="mt-3">
                  <p className="text-xs text-slate-500">Model Path:</p>
                  <code className="text-xs bg-slate-100 px-2 py-1 rounded break-all">
                    {path}
                  </code>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Preview Settings</h2>

        <div className="flex flex-wrap gap-3 mb-5">
          {MODEL_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedVariant(type)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                selectedVariant === type
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)} Preview
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">
          3D Preview — {selectedVariant.charAt(0).toUpperCase() + selectedVariant.slice(1)}
        </h2>

        {finalModelUrl ? (
          <ThreeDViewer modelUrl={finalModelUrl} />
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-600">
            <p className="font-semibold text-slate-800">No 3D model generated yet.</p>
            <p className="mt-2 text-sm">
              Click Generate Exterior or Generate Interior to create a model from photos.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}