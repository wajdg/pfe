import React from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { logout } from '../services/auth'

export default function BackofficeLayout() {
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/backoffice/login')
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="w-80 bg-slate-950 text-white border-r border-slate-800 shadow-xl">
          <div className="px-8 py-8 border-b border-slate-800">
            <Link to="/backoffice/dashboard" className="text-3xl font-semibold tracking-tight text-white">Meshy Admin</Link>
            <p className="mt-3 text-sm text-slate-400">Premium business control center</p>
          </div>
          <nav className="px-6 py-8 space-y-2">
            <Link to="/backoffice/dashboard" className="block rounded-3xl px-5 py-4 text-sm font-medium text-slate-100 hover:bg-slate-800">Dashboard</Link>
            <Link to="/backoffice/cars" className="block rounded-3xl px-5 py-4 text-sm font-medium text-slate-100 hover:bg-slate-800">Manage Cars</Link>
            <Link to="/backoffice/quotes" className="block rounded-3xl px-5 py-4 text-sm font-medium text-slate-100 hover:bg-slate-800">Manage Quotes</Link>
            <Link to="/backoffice/landing" className="block rounded-3xl px-5 py-4 text-sm font-medium text-slate-100 hover:bg-slate-800">Landing Settings</Link>
            <Link to="/backoffice/stats" className="block rounded-3xl px-5 py-4 text-sm font-medium text-slate-100 hover:bg-slate-800">Analytics</Link>
          </nav>
          <div className="mt-auto px-6 pb-8">
            <button onClick={handleLogout} className="w-full rounded-3xl bg-red-600 px-5 py-4 text-sm font-semibold text-white shadow-sm hover:bg-red-700">Logout</button>
          </div>
        </aside>

        <div className="flex-1 overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white/90 px-8 py-5 backdrop-blur-sm shadow-sm">
            <div>
              <h1 className="text-2xl font-semibold text-slate-950">Back Office</h1>
              <p className="text-sm text-slate-500">Professional management dashboard</p>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-sm text-slate-600">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2">Signed in as administrator</span>
            </div>
          </header>

          <main className="h-full overflow-y-auto p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
