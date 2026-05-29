import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register, getUser } from '../../services/auth'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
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
    setSuccess('')

    if (!email || !password || !confirmPassword) {
      return setError('Please complete all fields.')
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.')
    }
    if (password.length < 8) {
      return setError('Password must be at least 8 characters.')
    }

    setLoading(true)
    try {
      await register({ email, password })
      setSuccess('Admin account created successfully. Redirecting to login...')
      setTimeout(() => navigate('/backoffice/login'), 1400)
    } catch (err) {
      const status = err?.response?.status
      if (status === 400) {
        setError(err?.response?.data?.detail || 'Account already exists.')
      } else {
        setError('Unable to create admin account. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg bg-white shadow-xl rounded-3xl border border-slate-200 p-8">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-red-600">Create Admin</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3">Register an admin account</h1>
          <p className="mt-2 text-sm text-slate-500">Create a new admin account for the dashboard.</p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            type="email"
            className="w-full border border-slate-300 rounded-xl bg-white px-4 py-3 text-slate-900 focus:border-red-500 focus:ring-red-500"
          />

          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            className="w-full border border-slate-300 rounded-xl bg-white px-4 py-3 text-slate-900 focus:border-red-500 focus:ring-red-500"
          />

          <label className="block text-sm font-medium text-slate-700">Confirm Password</label>
          <input
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
            type="password"
            className="w-full border border-slate-300 rounded-xl bg-white px-4 py-3 text-slate-900 focus:border-red-500 focus:ring-red-500"
          />

          {error ? <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div> : null}
          {success ? <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">{success}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-3 text-white font-semibold shadow-sm hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/backoffice/login" className="font-semibold text-red-600 hover:text-red-700">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
