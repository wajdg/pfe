import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login, getUser } from '../../services/auth'
import { API_BASE_URL } from '../../lib/api'

export default function Login(){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  React.useEffect(() => {
    if (getUser()) {
      navigate('/backoffice/dashboard')
    }
  }, [navigate])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    console.log('Login endpoint:', `${API_BASE_URL}/api/auth/login`)
    try{
      await login({ email, password })
      navigate('/backoffice/dashboard')
    }catch(err){
      const status = err?.response?.status
      if(status === 404){
        setError('Login service not found.')
      } else if(status === 401){
        setError('Invalid email or password.')
      } else {
        setError(err?.response?.data?.detail || 'Login failed. Check your email and password.')
      }
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-white px-4 py-10">
      <div className="w-full max-w-lg bg-white shadow-xl rounded-3xl border border-slate-200 p-8">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-red-600">Admin Access</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3">Sign in to your dashboard</h1>
          <p className="mt-2 text-sm text-slate-500">Secure admin login for car sales management.</p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            value={email}
            onChange={e=>setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="w-full border border-slate-300 rounded-xl bg-white px-4 py-3 text-slate-900 focus:border-red-500 focus:ring-red-500"
          />

          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            value={password}
            onChange={e=>setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            className="w-full border border-slate-300 rounded-xl bg-white px-4 py-3 text-slate-900 focus:border-red-500 focus:ring-red-500"
          />

          {error ? <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-3 text-white font-semibold shadow-sm hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          No admin account?{' '}
          <Link to="/backoffice/register" className="font-semibold text-red-600 hover:text-red-700">
            Create one
          </Link>
        </div>
      </div>
    </div>
  )
}
