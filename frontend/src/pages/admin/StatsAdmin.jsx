import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import { setAuthToken } from '../../services/auth'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

export default function StatsAdmin(){
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if(!localStorage.getItem('token')){
      navigate('/backoffice/login')
      return
    }

    const token = localStorage.getItem('token')
    if (token) setAuthToken(token)

    const load = async ()=>{
      try{
        const res = await api.get('/api/stats')
        setStats(res.data)
      }catch(e){
        console.error('Could not load stats', e)
      }finally{ setLoading(false) }
    }
    load()
  }, [navigate])

  const statusColor = (status) => {
    if(!status) return 'text-slate-600'
    const lower = status.toLowerCase()
    if(lower.includes('new')) return 'text-blue-600'
    if(lower.includes('processing') || lower.includes('in progress')) return 'text-orange-500'
    if(lower.includes('completed')) return 'text-green-600'
    if(lower.includes('cancelled') || lower.includes('failed')) return 'text-red-600'
    return 'text-slate-600'
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.2)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-red-600 font-semibold">Back Office</p>
            <h1 className="mt-3 text-4xl font-semibold text-slate-950">Admin Statistics</h1>
            <p className="mt-2 text-slate-500">A refined overview of fleet performance, quote activity, and 3D production data.</p>
          </div>
          <Link to="/backoffice/dashboard" className="inline-flex items-center rounded-full border border-slate-200 bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition">Back to dashboard</Link>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.2)]">Loading analytics…</div>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-4">
            {[
              { label: 'Total Cars', value: stats?.totalCars ?? '—' },
              { label: 'Total Quotes', value: stats?.totalQuotes ?? '—' },
              { label: '3D Models', value: stats?.modelsGenerated ?? '—' },
              { label: 'Running Generations', value: stats?.modelsProcessing ?? '—' },
            ].map((item) => (
              <div key={item.label} className="rounded-[32px] border border-slate-200 bg-slate-950 p-7 text-white shadow-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{item.label}</p>
                <p className="mt-6 text-4xl font-semibold">{item.value}</p>
                <p className="mt-3 text-sm text-slate-400">Overview of current performance metrics.</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">Recent Quotes</h2>
                  <p className="mt-2 text-sm text-slate-500">Latest client submissions</p>
                </div>
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs uppercase text-red-600">Live</span>
              </div>
              {(!stats?.recentQuotes || stats.recentQuotes.length === 0) ? (
                <div className="text-sm text-slate-500">No recent quotes.</div>
              ) : (
                <div className="space-y-4">
                  {stats.recentQuotes.map((q) => (
                    <div key={q.id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="font-semibold text-slate-900">{q.client_name}</div>
                        <div className={statusColor(q.status)}>{q.status}</div>
                      </div>
                      <div className="mt-2 text-xs text-slate-500">{q.car_brand} {q.car_model}</div>
                      <div className="mt-2 text-xs text-slate-400">{new Date(q.date).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-slate-950 mb-4">Recent Cars</h2>
              {(!stats?.recentCars || stats.recentCars.length === 0) ? (
                <div className="text-sm text-slate-500">No recent cars.</div>
              ) : (
                <div className="space-y-4">
                  {stats.recentCars.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                      <img src={c.thumbnail || '/placeholder-vehicle.png'} alt="thumb" className="h-16 w-24 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900">{c.marque} {c.modele}</div>
                        <div className="text-sm text-slate-500">{c.prix ? c.prix + ' €' : '—'}</div>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${c['3d_available'] ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                        {c['3d_available'] ? '3D' : 'No 3D'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-slate-950 p-6 text-white shadow-xl">
              <h2 className="text-xl font-semibold mb-4">AI 3D Monitoring</h2>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="rounded-[24px] bg-slate-900 p-4">Running: <span className="font-semibold text-red-400">{stats?.modelsProcessing ?? 0}</span></div>
                <div className="rounded-[24px] bg-slate-900 p-4">Generated: <span className="font-semibold text-red-400">{stats?.modelsGenerated ?? 0}</span></div>
                <div className="rounded-[24px] bg-slate-900 p-4">
                  <div className="font-semibold text-slate-200">Recent Model Updates</div>
                  <ul className="mt-3 space-y-2 text-slate-400">
                    {stats?.recentCars?.slice(0,3).map((c) => (
                      <li key={c.id}>{c.marque} {c.modele} — {c.exterior_status || 'Pending'}</li>
                    ))}
                    {(!stats?.recentCars || stats.recentCars.length === 0) && <li>No recent model updates.</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-semibold text-slate-950">Quotes / Month</h3>
                  <p className="text-sm text-slate-500">Monthly demand trend</p>
                </div>
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs uppercase text-red-600">Performance</span>
              </div>
              <div className="space-y-4">
                {(stats?.analytics?.quotesPerMonth || []).map((m,i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{m.month}</span>
                      <span>{m.count}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div style={{width: `${Math.min(100, (m.count||0)*10)}%`}} className="h-full rounded-full bg-red-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-semibold text-slate-950">Quotes by Status</h3>
                  <p className="text-sm text-slate-500">Status distribution overview</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase text-slate-600">Breakdown</span>
              </div>
              <div className="space-y-4">
                {(stats?.analytics?.quotesByStatus || []).map((s,i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                      <span>{s.status}</span>
                      <span>{s.count}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div style={{width:`${Math.min(100, (s.count||0)*5)}%`}} className="h-full rounded-full bg-red-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-950">Activity Feed</h3>
              <span className="text-sm text-slate-500">System updates</span>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              {(stats?.activityFeed || []).length > 0 ? (
                stats.activityFeed.map((a,i) => (
                  <div key={i} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">{new Date(a.date).toLocaleString()} — {a.message}</div>
                ))
              ) : (
                <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-slate-400">No recent activity.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
