import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Banner } from '../components/Banner'

const inputCls =
  'mt-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-slate-900 transition focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'

const btnPrimary =
  'rounded-lg border border-blue-800 bg-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:opacity-55 dark:border-sky-400/50 dark:bg-sky-500 dark:text-slate-900 dark:hover:bg-sky-400'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    try {
      await register(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-[420px] rounded-xl border border-slate-200/90 bg-white p-6 shadow-md dark:border-slate-600/80 dark:bg-slate-800 dark:shadow-black/20">
      <h1 className="mb-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Create account
      </h1>
      <p className="mb-4 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
        Use a real email format; password min 8 chars.
      </p>
      {error && <Banner type="error">{error}</Banner>}
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-900 dark:text-slate-100">
          Email
          <input
            type="email"
            className={inputCls}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-900 dark:text-slate-100">
          Password
          <input
            type="password"
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className={btnPrimary} disabled={loading}>
          {loading ? 'Creating…' : 'Register'}
        </button>
      </form>
      <p className="mt-4 text-[0.95rem] text-slate-600 opacity-90 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue-700 hover:underline dark:text-sky-400">
          Log in
        </Link>
      </p>
    </div>
  )
}
