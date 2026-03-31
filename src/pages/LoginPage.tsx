import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { apiLogin, apiRegister } from '../api/listingsApi'
import { useAuth } from '../context/AuthContext'
import { setAuthToken } from '../lib/authToken'
import { syncLocalFavoritesToServer } from '../lib/syncLocalFavorites'

type KirishLocationState = {
  requireAuthForLike?: boolean
  message?: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const likeHint = (location.state as KirishLocationState | null)?.message
  const { refreshUser } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [login, setLogin] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (mode === 'register') {
      if (password !== passwordConfirm) {
        setError('Parollar mos emas.')
        return
      }
    }
    setLoading(true)
    try {
      const res =
        mode === 'login'
          ? await apiLogin(login.trim(), password)
          : await apiRegister({
              username: username.trim(),
              email: email.trim(),
              password,
              password_confirm: passwordConfirm,
            })
      setAuthToken(res.token)
      await syncLocalFavoritesToServer()
      await refreshUser()
      navigate(-1)
      if (window.history.length <= 1) navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#f8fafc] px-5 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="mx-auto max-w-md pt-2">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#1a73e8]"
        >
          <ArrowLeft className="size-4" strokeWidth={2.25} />
          Bosh sahifa
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Hisob</h1>
        <p className="mt-1 text-[14px] text-gray-500">
          Sharh, baho va saqlangan e&apos;lonlar uchun tizimga kiring yoki ro&apos;yxatdan
          o&apos;ting.
        </p>

        <div className="mt-6 flex rounded-2xl bg-gray-100 p-1">
          <button
            type="button"
            className={`flex-1 rounded-xl py-2.5 text-[14px] font-semibold transition ${
              mode === 'login' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
            onClick={() => {
              setMode('login')
              setError(null)
            }}
          >
            Kirish
          </button>
          <button
            type="button"
            className={`flex-1 rounded-xl py-2.5 text-[14px] font-semibold transition ${
              mode === 'register' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
            onClick={() => {
              setMode('register')
              setError(null)
            }}
          >
            Ro&apos;yxatdan o&apos;tish
          </button>
        </div>

        <form
          onSubmit={(e) => void onSubmit(e)}
          className="mt-6 space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
        >
          {likeHint ? (
            <p className="rounded-xl border border-[#cfe4fc] bg-[#f0f7ff] px-3 py-2.5 text-[13px] leading-relaxed text-[#1557b8]">
              {likeHint}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
          ) : null}

          {mode === 'login' ? (
            <div>
              <label htmlFor="login-field" className="text-[13px] font-medium text-gray-600">
                Email yoki foydalanuvchi nomi
              </label>
              <input
                id="login-field"
                autoComplete="username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
                required
              />
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="reg-user" className="text-[13px] font-medium text-gray-600">
                  Foydalanuvchi nomi
                </label>
                <input
                  id="reg-user"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
                  required
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="text-[13px] font-medium text-gray-600">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
                  required
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="pw" className="text-[13px] font-medium text-gray-600">
              Parol
            </label>
            <div className="relative mt-1">
              <input
                id="pw"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-3 pr-11 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
                required
                minLength={mode === 'register' ? 8 : 1}
              />
              <button
                type="button"
                className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="size-5" strokeWidth={2} />
                ) : (
                  <Eye className="size-5" strokeWidth={2} />
                )}
              </button>
            </div>
            {mode === 'register' ? (
              <p className="mt-1 text-[12px] text-gray-400">Kamida 8 belgi</p>
            ) : null}
          </div>

          {mode === 'register' ? (
            <div>
              <label htmlFor="pw2" className="text-[13px] font-medium text-gray-600">
                Parolni tasdiqlang
              </label>
              <div className="relative mt-1">
                <input
                  id="pw2"
                  type={showPasswordConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-3 pr-11 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                  onClick={() => setShowPasswordConfirm((v) => !v)}
                  aria-label={showPasswordConfirm ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
                  aria-pressed={showPasswordConfirm}
                >
                  {showPasswordConfirm ? (
                    <EyeOff className="size-5" strokeWidth={2} />
                  ) : (
                    <Eye className="size-5" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1a73e8] py-3 text-[15px] font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-[#1557b8] disabled:opacity-60"
          >
            {loading ? 'Kutilmoqda…' : mode === 'login' ? 'Kirish' : "Ro'yxatdan o'tish"}
          </button>
        </form>
      </div>
    </div>
  )
}
