import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronDown,
  LogOut,
  MapPin,
  Trash2,
  User,
} from 'lucide-react'
import { updateUserProfile } from '../api/listingsApi'
import { useAuth } from '../context/AuthContext'
import { REGION_STORAGE_KEY, UZ_REGIONS } from '../data/regions'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, ready, logout, refreshUser } = useAuth()
  const [region, setRegion] = useState(() => {
    try {
      const s = localStorage.getItem(REGION_STORAGE_KEY)
      if (s && (UZ_REGIONS as readonly string[]).includes(s)) return s
    } catch {
      /* */
    }
    return UZ_REGIONS[0]
  })
  const [regionOpen, setRegionOpen] = useState(false)
  const regionWrapRef = useRef<HTMLDivElement>(null)

  const [editName, setEditName] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  /** Serverdagi rasm saqlanguncha o‘chirishni belgilaydi; API chaqirilmaydi. */
  const [pendingRemoveAvatar, setPendingRemoveAvatar] = useState(false)
  const [saveErr, setSaveErr] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) setEditName(user.username)
  }, [user])

  useEffect(() => {
    function closePointer(e: MouseEvent) {
      if (regionWrapRef.current && !regionWrapRef.current.contains(e.target as Node)) {
        setRegionOpen(false)
      }
    }
    document.addEventListener('mousedown', closePointer)
    return () => document.removeEventListener('mousedown', closePointer)
  }, [])

  async function onSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setSaveErr(null)

    const nameTrim = editName.trim()
    const nameChanged = nameTrim.length > 0 && nameTrim !== user.username
    const hasNewAvatar = Boolean(avatarFile && avatarFile.size > 0)
    const willClearAvatar = pendingRemoveAvatar && !hasNewAvatar

    if (!nameChanged && !hasNewAvatar && !willClearAvatar) {
      return
    }

    setSaving(true)
    try {
      if (hasNewAvatar) {
        const fd = new FormData()
        if (nameChanged) fd.set('username', nameTrim)
        fd.set('avatar', avatarFile!)
        await updateUserProfile(fd)
      } else {
        const body: { username?: string; clear_avatar?: boolean } = {}
        if (nameChanged) body.username = nameTrim
        if (willClearAvatar) body.clear_avatar = true
        await updateUserProfile(body)
      }
      setAvatarFile(null)
      setPendingRemoveAvatar(false)
      await refreshUser()
    } catch (err) {
      setSaveErr(err instanceof Error ? err.message : 'Saqlanmadi')
    } finally {
      setSaving(false)
    }
  }

  function onMarkRemoveAvatar() {
    if (!user?.avatar && !avatarFile) return
    setSaveErr(null)
    setAvatarFile(null)
    setPendingRemoveAvatar(true)
  }

  function onCancelRemoveAvatar() {
    setPendingRemoveAvatar(false)
  }

  function persistRegion(r: string) {
    setRegion(r)
    try {
      localStorage.setItem(REGION_STORAGE_KEY, r)
    } catch {
      /* */
    }
    setRegionOpen(false)
    window.dispatchEvent(new Event('osonuyjoy-region'))
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white text-[14px] text-gray-500">
        Yuklanmoqda…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/kirish" replace />
  }

  return (
    <div className="min-h-dvh bg-[#f8fafc] pb-28">
      <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 px-4 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-800 transition active:scale-95"
            aria-label="Orqaga"
          >
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </button>
          <h1 className="text-lg font-bold text-gray-900 sm:text-xl">Shaxsiy kabinet</h1>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex shrink-0 justify-center sm:justify-start">
              {user.avatar && !pendingRemoveAvatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="size-24 rounded-2xl object-cover ring-2 ring-[#e8f1fe]"
                />
              ) : (
                <div className="flex size-24 items-center justify-center rounded-2xl bg-[#e8f1fe]">
                  <User className="size-12 text-[#1a73e8]" strokeWidth={1.5} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-gray-400">Hisob</p>
              <p className="truncate text-xl font-bold text-gray-900">{user.username}</p>
              <p className="mt-0.5 truncate text-[14px] text-gray-500">{user.email}</p>
            </div>
          </div>

          <form onSubmit={(e) => void onSaveProfile(e)} className="mt-6 space-y-4 border-t border-gray-100 pt-6">
            <h2 className="text-[15px] font-bold text-gray-900">Profilni tahrirlash</h2>
            {saveErr ? (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{saveErr}</p>
            ) : null}
            <div>
              <label htmlFor="prof-name" className="text-[13px] font-medium text-gray-600">
                Foydalanuvchi nomi
              </label>
              <input
                id="prof-name"
                name="username"
                autoComplete="username"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:ring-2"
              />
            </div>
            <div>
              <label htmlFor="prof-avatar" className="text-[13px] font-medium text-gray-600">
                Profil rasmi
              </label>
              <input
                id="prof-avatar"
                key={`${user.avatar ?? ''}-${pendingRemoveAvatar}-${avatarFile?.name ?? ''}`}
                type="file"
                accept="image/*"
                className="mt-1.5 block w-full text-[14px] text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#e8f1fe] file:px-4 file:py-2 file:text-[13px] file:font-semibold file:text-[#1a73e8]"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null
                  setAvatarFile(f)
                  if (f) setPendingRemoveAvatar(false)
                }}
              />
              {pendingRemoveAvatar ? (
                <p className="mt-2 text-[12px] text-amber-800">
                  Rasm o‘chirish saqlanguncha kutilyapti. O‘zgarishlarni saqlashni bosing yoki{' '}
                  <button
                    type="button"
                    className="font-semibold text-[#1a73e8] underline-offset-2 hover:underline"
                    onClick={onCancelRemoveAvatar}
                  >
                    bekor qiling
                  </button>
                  .
                </p>
              ) : null}
              {user.avatar && !pendingRemoveAvatar ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={onMarkRemoveAvatar}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-[13px] font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="size-4" strokeWidth={2} />
                  Rasmni o‘chirish
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#1a73e8] px-6 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#1557b8] disabled:opacity-60"
            >
              {saving ? 'Saqlanmoqda…' : 'O‘zgarishlarni saqlash'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300">
          <div ref={regionWrapRef} className="relative">
            <p className="text-[13px] font-medium text-gray-400">Joylashuv</p>
            <button
              type="button"
              className="mt-1 flex max-w-full items-center gap-1.5 text-left"
              aria-expanded={regionOpen}
              aria-haspopup="listbox"
              onClick={() => setRegionOpen((o) => !o)}
            >
              <MapPin className="size-5 shrink-0 text-[#1a73e8]" strokeWidth={2} />
              <span className="text-[16px] font-semibold text-gray-900">{region}</span>
              <ChevronDown
                className={`size-5 shrink-0 text-gray-400 transition ${regionOpen ? 'rotate-180' : ''}`}
                strokeWidth={2}
              />
            </button>
            {regionOpen ? (
              <ul
                className="absolute left-0 top-full z-20 mt-2 max-h-[min(18rem,50vh)] w-full max-w-sm overflow-y-auto rounded-2xl border border-gray-100 bg-white py-2 shadow-lg"
                role="listbox"
              >
                {UZ_REGIONS.map((r) => (
                  <li key={r} role="presentation">
                    <button
                      type="button"
                      role="option"
                      className={`w-full px-4 py-2.5 text-left text-[15px] font-medium transition hover:bg-[#f5f6fa] ${
                        r === region ? 'bg-[#e8f1fe] text-[#1a73e8]' : 'text-gray-900'
                      }`}
                      onClick={() => persistRegion(r)}
                    >
                      {r}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>

        <div className="flex flex-wrap gap-3 pb-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-[14px] font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
          >
            Bosh sahifa
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-[14px] font-semibold text-red-700 transition hover:bg-red-100"
          >
            <LogOut className="size-4" strokeWidth={2.25} />
            Chiqish
          </button>
        </div>
      </div>
    </div>
  )
}
