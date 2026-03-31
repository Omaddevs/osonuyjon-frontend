import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell,
  Building2,
  Camera,
  Clock3,
  Fence,
  Heart,
  Home,
  Hotel,
  LandPlot,
  MapPin,
  Music2,
  PhoneCall,
  Play,
  PlusSquare,
  Search,
  Send,
  SlidersHorizontal,
  Star,
  TreePine,
  User,
  X,
} from 'lucide-react'
import DiscoverMapSection from '../components/DiscoverMapSection'
import EmptyListingsState from '../components/EmptyListingsState'
import FavoritesSection from '../components/FavoritesSection'
import HomeCategoryListingSection from '../components/HomeCategoryListingSection'
import ListingFavoriteButton from '../components/ListingFavoriteButton'
import ReelsSection from '../components/reels/ReelsSection'
import NotificationsPanel, {
  type AppNotification,
} from '../components/NotificationsPanel'
import { fetchListings, fetchUserNotifications, markNotificationRead } from '../api/listingsApi'
import { readStoredRegion } from '../data/regions'
import type { PropertyListing } from '../data/listings'
import { getAuthToken } from '../lib/authToken'
import logoMark from '../images/logo/logo.png'

const LISTING_PLACEHOLDER =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&auto=format&fit=crop'

const categories = [
  { id: 'uylar', label: 'Uylar', Icon: Home },
  { id: 'ijara', label: 'Ijara', Icon: Clock3 },
  { id: 'hovli', label: 'Hovli', Icon: Fence },
  { id: 'kvartira', label: 'Kvartira', Icon: Building2 },
  { id: 'dacha', label: 'Dacha', Icon: TreePine },
  { id: 'mehmonxona', label: 'Mehmonxona', Icon: Hotel },
  { id: 'quruq-yer', label: 'Quruq yer', Icon: LandPlot },
] as const

const SOCIAL_LINKS = [
  { label: 'Telegram', href: 'https://t.me/osonuyjoy', Icon: Send },
  { label: 'Instagram', href: 'https://instagram.com/osonuyjoy', Icon: Camera },
  { label: 'YouTube', href: 'https://youtube.com/@osonuyjoy', Icon: Play },
  { label: 'TikTok', href: 'https://tiktok.com/@osonuyjoy', Icon: Music2 },
] as const

const CONTACT_PHONE = '+998 87 735 36 36'

const navItems = [
  { id: 'home', label: 'Bosh sahifa', Icon: Home },
  { id: 'explore', label: 'Kashf qilish', Icon: MapPin },
  { id: 'fav', label: 'Sevimlilar', Icon: Heart },
  { id: 'chat', label: "E'lon", Icon: PlusSquare },
  { id: 'profile', label: 'Profil', Icon: User },
] as const

type NavTabId = (typeof navItems)[number]['id']

const ROOM_OPTIONS = ['1', '2', '3', '4', '5+'] as const

type DealFilter = 'all' | 'ijara' | 'sotuv'

type PropertyFilters = {
  dealType: DealFilter
  typeIds: string[]
  priceMin: string
  priceMax: string
  rooms: string[]
  areaMin: string
  areaMax: string
  floorMin: string
  floorMax: string
  furnished: 'any' | 'yes' | 'no'
  condition: 'any' | 'cosmetic' | 'good' | 'new'
}

const emptyFilters = (): PropertyFilters => ({
  dealType: 'all',
  typeIds: [],
  priceMin: '',
  priceMax: '',
  rooms: [],
  areaMin: '',
  areaMax: '',
  floorMin: '',
  floorMax: '',
  furnished: 'any',
  condition: 'any',
})

export default function HomePage() {
  const navigate = useNavigate()
  const [navTab, setNavTab] = useState<NavTabId>('home')

  const onNavTab = (id: NavTabId) => {
    if (id === 'chat') {
      if (!getAuthToken()) {
        navigate('/kirish')
        return
      }
      navigate('/elon-berish')
      return
    }
    if (id === 'profile') {
      if (!getAuthToken()) {
        navigate('/kirish')
        return
      }
      navigate('/profil')
      return
    }
    setNavTab(id)
  }
  const [region, setRegion] = useState(() => readStoredRegion())
  const [filterOpen, setFilterOpen] = useState(false)
  const [filters, setFilters] = useState<PropertyFilters>(emptyFilters)
  const vipScrollRef = useRef<HTMLDivElement>(null)
  const [vipScrollIdx, setVipScrollIdx] = useState(0)
  const [vipCanScroll, setVipCanScroll] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const unreadNotifCount = notifications.filter((n) => !n.read).length
  const [headerElevated, setHeaderElevated] = useState(false)

  const [vipListings, setVipListings] = useState<PropertyListing[]>([])
  const [hovliListings, setHovliListings] = useState<PropertyListing[]>([])
  const [kvartiraListings, setKvartiraListings] = useState<PropertyListing[]>([])
  const [dachaListings, setDachaListings] = useState<PropertyListing[]>([])
  const [mehmonxonaListings, setMehmonxonaListings] = useState<PropertyListing[]>([])
  const [quruqYerListings, setQuruqYerListings] = useState<PropertyListing[]>([])
  const [ijaraListings, setIjaraListings] = useState<PropertyListing[]>([])
  const [homeListingsError, setHomeListingsError] = useState<string | null>(null)
  const [homeListingsLoading, setHomeListingsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setHomeListingsLoading(true)
    Promise.all([
      fetchListings({ vip: true }),
      fetchListings({ category: 'hovli' }),
      fetchListings({ category: 'kvartira' }),
      fetchListings({ category: 'dacha' }),
      fetchListings({ category: 'mehmonxona' }),
      fetchListings({ category: 'quruq-yer' }),
      fetchListings({ category: 'ijara' }),
    ])
      .then(([vip, hov, kv, da, meh, qy, ij]) => {
        if (!cancelled) {
          setVipListings(vip.slice(0, 6))
          setHovliListings(hov.slice(0, 4))
          setKvartiraListings(kv.slice(0, 4))
          setDachaListings(da.slice(0, 4))
          setMehmonxonaListings(meh.slice(0, 4))
          setQuruqYerListings(qy.slice(0, 4))
          setIjaraListings(ij.slice(0, 4))
          setHomeListingsError(null)
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setVipListings([])
          setHovliListings([])
          setKvartiraListings([])
          setDachaListings([])
          setMehmonxonaListings([])
          setQuruqYerListings([])
          setIjaraListings([])
          setHomeListingsError(e instanceof Error ? e.message : "Ma'lumot yuklanmadi")
        }
      })
      .finally(() => {
        if (!cancelled) setHomeListingsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      setNotifications([])
      return
    }
    let cancelled = false
    fetchUserNotifications()
      .then((rows) => {
        if (cancelled) return
        setNotifications(
          rows.map((n) => ({
            id: String(n.id),
            title: n.title,
            body: n.body,
            at: new Date(n.at).toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short' }),
            read: n.read,
          })),
        )
      })
      .catch(() => {
        if (!cancelled) setNotifications([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const syncVipScroll = useCallback(() => {
    const el = vipScrollRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    const maxScroll = Math.max(0, scrollWidth - clientWidth)
    setVipCanScroll(maxScroll > 8)
    if (maxScroll <= 0) {
      setVipScrollIdx(0)
      return
    }
    const n = vipListings.length
    const t = scrollLeft / maxScroll
    setVipScrollIdx(Math.min(Math.max(n - 1, 0), Math.round(t * Math.max(n - 1, 0))))
  }, [vipListings.length])

  useEffect(() => {
    syncVipScroll()
    const el = vipScrollRef.current
    if (!el) return
    el.addEventListener('scroll', syncVipScroll, { passive: true })
    const ro = new ResizeObserver(syncVipScroll)
    ro.observe(el)
    window.addEventListener('resize', syncVipScroll)
    return () => {
      el.removeEventListener('scroll', syncVipScroll)
      ro.disconnect()
      window.removeEventListener('resize', syncVipScroll)
    }
  }, [syncVipScroll, vipListings.length])

  useEffect(() => {
    if (!filterOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [filterOpen])

  useEffect(() => {
    if (!filterOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setFilterOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [filterOpen])

  useEffect(() => {
    const onRegion = () => setRegion(readStoredRegion())
    window.addEventListener('osonuyjoy-region', onRegion)
    return () => window.removeEventListener('osonuyjoy-region', onRegion)
  }, [])

  useEffect(() => {
    const threshold = 4
    function onScroll() {
      setHeaderElevated(window.scrollY > threshold)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const headerShadowClass = headerElevated
    ? 'shadow-[0_4px_20px_rgba(15,23,42,0.08)]'
    : 'shadow-none'

  const headerBorderClass = headerElevated
    ? 'border-b border-gray-100'
    : 'border-b border-transparent'

  return (
    <div className="min-h-dvh w-full bg-white lg:bg-[#f0f2f5]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col bg-white pb-28 shadow-[0_0_0_1px_rgba(0,0,0,0.04)] lg:my-4 lg:min-h-[calc(100dvh-2rem)] lg:rounded-2xl lg:pb-10 lg:shadow-[0_12px_40px_rgba(15,23,42,0.08)]">
        {/* Navbar: faqat logo + menyu — sticky va z-index */}
        <nav
          className={`sticky top-0 z-[1000] hidden bg-white backdrop-blur-sm transition-[box-shadow,border-color] duration-200 ease-out supports-[backdrop-filter]:bg-white/95 lg:flex lg:items-center lg:justify-between lg:gap-6 lg:rounded-t-2xl lg:px-8 lg:py-3 ${headerBorderClass} ${headerShadowClass}`}
          aria-label="Asosiy navigatsiya"
        >
          <Link
            to="/"
            className="flex min-w-0 shrink-0 items-center py-0.5"
            aria-label="Oson uy-joy — bosh sahifa"
          >
            <img
              src={logoMark}
              alt="Oson uy-joy"
              width={310}
              height={135}
              className="h-9 w-auto max-w-[min(240px,32vw)] object-contain object-left sm:h-10 sm:max-w-[min(280px,36vw)]"
            />
          </Link>
          <div className="no-scrollbar flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto lg:justify-center xl:gap-2">
            {navItems.map(({ id, label, Icon }) => {
              const active = navTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavTab(id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#f5f6fa] xl:gap-2 xl:px-4 xl:py-2.5 xl:text-sm ${
                    active ? 'bg-[#e8f1fe] text-[#1a73e8]' : 'text-gray-500'
                  }`}
                >
                  <Icon className="size-[18px] xl:size-5" strokeWidth={active ? 2.5 : 2} />
                  {label}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-800 transition hover:bg-gray-200 active:scale-95"
            aria-label="Bildirishnomalar"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen(true)}
          >
            <Bell className="size-[22px]" strokeWidth={2} />
            {unreadNotifCount > 0 ? (
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-red-500 ring-2 ring-[#f5f6fa]" />
            ) : null}
          </button>
        </nav>

        {/* Mobil: logo + bell — viewport bo‘yicha fixed, kontent spacer bilan pastga suriladi */}
        <header
          className={`fixed left-0 right-0 top-0 z-[1000] bg-white pt-[max(0.75rem,env(safe-area-inset-top))] transition-[box-shadow,border-color] duration-200 ease-out lg:hidden ${headerBorderClass} ${headerShadowClass}`}
        >
          <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 px-5 pb-3 pt-1">
            <Link
              to="/"
              className="flex min-w-0 flex-1 items-center py-0.5"
              aria-label="Oson uy-joy — bosh sahifa"
            >
              <img
                src={logoMark}
                alt="Oson uy-joy"
                width={310}
                height={135}
                className="h-10 w-auto max-w-[min(220px,calc(100vw-5.5rem))] object-contain object-left"
              />
            </Link>
            <button
              type="button"
              className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-800 transition active:scale-95"
              aria-label="Bildirishnomalar"
              aria-expanded={notifOpen}
              onClick={() => setNotifOpen(true)}
            >
              <Bell className="size-[22px]" strokeWidth={2} />
              {unreadNotifCount > 0 ? (
                <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-red-500 ring-2 ring-[#f5f6fa]" />
              ) : null}
            </button>
          </div>
        </header>
        {/* Header balandligi: max(safe,12px) + pt-1 + h-10 + pb-3 + border */}
        <div
          className="shrink-0 lg:hidden"
          style={{
            height:
              'calc(max(0.75rem, env(safe-area-inset-top, 0px)) + 3.5rem + 1px)',
          }}
          aria-hidden
        />

        {navTab !== 'explore' ? (
        <div className="flex w-full gap-3 px-5 pb-4 pt-3 lg:px-8 lg:pb-5 lg:pt-5">
            <label className="flex min-h-[52px] flex-1 cursor-text items-center gap-3 rounded-full bg-[#f5f6fa] px-4 lg:rounded-[14px]">
              <Search className="size-5 shrink-0 text-[#1a73e8]" strokeWidth={2} />
              <input
                type="search"
                placeholder="Qidiruv..."
                className="min-w-0 flex-1 bg-transparent text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
                autoComplete="off"
              />
            </label>
            <button
              type="button"
              className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-[#1a73e8] text-white shadow-sm transition active:scale-[0.98]"
              aria-label="Filtrlarni ochish"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen(true)}
            >
              <SlidersHorizontal className="size-[22px]" strokeWidth={2} />
            </button>
          </div>
        ) : null}

        {navTab === 'explore' ? (
          <div className="w-full flex-1 px-0 pb-0 lg:px-8 lg:pb-6">
            <DiscoverMapSection onBack={() => setNavTab('home')} />
          </div>
        ) : (
        <div className="relative z-0 flex flex-col lg:flex-row lg:items-start lg:gap-8 lg:px-8">
          {/* Mobil va planshet: kategoriyalar — faqat bosh sahifa */}
          {navTab === 'home' ? (
            <>
              <div
                className="no-scrollbar relative z-0 flex justify-start gap-5 overflow-x-auto px-5 pb-8 lg:hidden"
                aria-label="Kategoriyalar"
              >
                {categories.map(({ id, label, Icon }) => (
                  <Link
                    key={id}
                    to={`/elonlar/${id}`}
                    className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2 text-inherit no-underline"
                  >
                    <span className="flex size-[64px] items-center justify-center rounded-full bg-[#e8f1fe]">
                      <Icon className="size-7 text-[#1a73e8]" strokeWidth={2.25} />
                    </span>
                    <span className="max-w-[4.5rem] text-center text-[11px] font-semibold leading-tight text-gray-900">
                      {label}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ) : null}

          {/* Web (lg+): kategoriyalar chap sidebar */}
          {navTab === 'home' ? (
          <aside
            className="sticky top-[4.75rem] z-30 hidden w-[min(260px,calc(100vw-2rem))] shrink-0 flex-col gap-0.5 self-start border-r border-gray-100 pr-5 lg:flex xl:w-[280px] xl:pr-6"
            aria-label="Kategoriyalar"
          >
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Kategoriyalar
            </p>
            {categories.map(({ id, label, Icon }) => (
              <Link
                key={id}
                to={`/elonlar/${id}`}
                className="flex min-h-[3rem] w-full items-center gap-x-2.5 rounded-xl px-2.5 py-2 text-left text-inherit no-underline transition hover:bg-[#f5f6fa] active:bg-[#e8f1fe] lg:px-3"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e8f1fe]">
                  <Icon className="size-[22px] text-[#1a73e8]" strokeWidth={2.25} />
                </span>
                <span className="min-w-0 flex-1 break-words text-[13px] font-semibold leading-snug text-gray-900">
                  {label}
                </span>
                <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold leading-[1.1] text-[#1a73e8]">
                  Barchasi
                </span>
              </Link>
            ))}
            <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Ijtimoiy tarmoqlarimiz
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#f5f6fa] px-2.5 py-2 text-[12px] font-semibold text-gray-800 transition hover:bg-[#e8f1fe]"
                  >
                    <Icon className="size-3.5 text-[#1a73e8]" strokeWidth={2.2} />
                    {label}
                  </a>
                ))}
              </div>
              <a
                href={`tel:${CONTACT_PHONE.replace(/\s/g, '')}`}
                className="mt-3 inline-flex items-center gap-2 text-[13px] font-semibold text-[#1a73e8]"
              >
                <PhoneCall className="size-4" strokeWidth={2.2} />
                {CONTACT_PHONE}
              </a>
            </div>
          </aside>
          ) : null}

          <div className="min-w-0 flex-1">
        {navTab === 'home' ? (
          <>
        {homeListingsError ? (
          <div className="mx-5 mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] text-amber-950 lg:mx-0">
            API ulanmadi: {homeListingsError}. Backend ishga tushirilganini tekshiring (
            <code className="rounded bg-amber-100/80 px-1">runserver</code>).
          </div>
        ) : null}
        {/* VIP e'lonlar */}
        <section className="pb-8">
          <div className="mb-4 flex items-end justify-between gap-3 px-5 lg:px-0">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
              <span
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-amber-950 shadow-[0_2px_8px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-amber-500/40"
                aria-hidden
              >
                VIP
              </span>
              <h2 className="text-lg font-bold tracking-tight text-gray-900 lg:text-2xl">
                VIP e&apos;lonlar
              </h2>
            </div>
            <Link
              to="/elonlar/vip"
              className="text-[14px] font-semibold text-[#1a73e8] active:opacity-70"
            >
              Barchasini ko&apos;rish
            </Link>
          </div>
          {homeListingsLoading ? (
            <div className="px-5 py-10 text-center text-[14px] text-gray-500 lg:px-0">
              Yuklanmoqda…
            </div>
          ) : homeListingsError ? null : vipListings.length === 0 ? (
            <div className="px-5 lg:px-0">
              <EmptyListingsState />
            </div>
          ) : (
          <div
            ref={vipScrollRef}
            className="no-scrollbar flex gap-4 overflow-x-auto px-5 pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:gap-6 lg:px-0 xl:grid-cols-3"
          >
            {vipListings.map((p) => (
              <div
                key={p.id}
                className="relative w-[min(280px,calc(100vw-2.5rem))] shrink-0 sm:w-full sm:shrink"
              >
                <Link
                  to={`/mulk/${p.id}`}
                  className="block text-inherit no-underline"
                >
                  <article className="h-full overflow-hidden rounded-[20px] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] transition hover:shadow-[0_12px_36px_rgba(15,23,42,0.12)] active:scale-[0.99]">
                  <div className="relative aspect-[5/3] w-full overflow-hidden">
                    <img
                      src={p.images[0] ?? LISTING_PLACEHOLDER}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    <span
                      className="absolute left-3 top-3 inline-flex items-center rounded-md bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950 shadow-md ring-1 ring-amber-500/35"
                      aria-label="VIP e&apos;lon"
                    >
                      VIP
                    </span>
                  </div>
                  <div className="space-y-2.5 p-4 pt-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#e8f1fe] px-3 py-1 text-[12px] font-semibold text-[#1a73e8]">
                        {p.type}
                      </span>
                      <div className="ml-auto flex items-center gap-1 text-[13px] text-gray-500">
                        <Star className="size-4 fill-amber-400 text-amber-400" strokeWidth={0} />
                        <span className="font-medium">{p.rating}</span>
                      </div>
                    </div>
                    <h3 className="text-[17px] font-bold leading-snug text-gray-900">{p.title}</h3>
                    <p className="flex items-center gap-1.5 text-[13px] text-gray-400">
                      <MapPin className="size-3.5 shrink-0" strokeWidth={2} />
                      {p.district}, {region}
                    </p>
                    <p className="pt-0.5">
                      <span className="text-xl font-bold text-[#1a73e8]">{p.price}</span>
                      <span className="text-[13px] font-medium text-gray-400">
                        {' '}
                        {p.priceLabel}
                      </span>
                    </p>
                  </div>
                </article>
                </Link>
                <ListingFavoriteButton listingId={String(p.id)} />
              </div>
            ))}
          </div>
          )}
          {vipCanScroll ? (
            <div
              className="flex justify-center gap-1.5 px-5 pb-1 pt-2 sm:hidden"
              aria-label="Gorizontal scroll holati"
            >
              {vipListings.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ease-out ${
                    i === vipScrollIdx
                      ? 'w-6 bg-[#1a73e8] shadow-[0_0_10px_rgba(26,115,232,0.45)]'
                      : 'w-1.5 bg-[#c5d3eb]'
                  }`}
                />
              ))}
            </div>
          ) : null}
        </section>

        <HomeCategoryListingSection
          title="Hovli"
          subtitle="Keng hovli va hovli uylar — oila uchun qulay yashash."
          seeAllHref="/elonlar/hovli"
          listings={hovliListings}
          loading={homeListingsLoading}
          apiError={Boolean(homeListingsError)}
          region={region}
          accent="slate"
        />

        <div className="space-y-2 lg:space-y-4">
          <HomeCategoryListingSection
            title="Kvartiralar"
            subtitle="Toshkent bo‘ylab zamonaviy va remontlangan kvartiralar — ijara va sotuv."
            seeAllHref="/elonlar/kvartira"
            listings={kvartiraListings}
            loading={homeListingsLoading}
            apiError={Boolean(homeListingsError)}
            region={region}
            accent="blue"
          />
          <HomeCategoryListingSection
            title="Dachalar"
            subtitle="Bog‘, hovli va dam olish uchun qulay dacha uylari."
            seeAllHref="/elonlar/dacha"
            listings={dachaListings}
            loading={homeListingsLoading}
            apiError={Boolean(homeListingsError)}
            region={region}
            accent="emerald"
          />
          <HomeCategoryListingSection
            title="Mehmonxonalar"
            subtitle="Kechalik va qisqa muddatli turar joy — biznes va sayohat uchun."
            seeAllHref="/elonlar/mehmonxona"
            listings={mehmonxonaListings}
            loading={homeListingsLoading}
            apiError={Boolean(homeListingsError)}
            region={region}
            accent="violet"
          />
          <HomeCategoryListingSection
            title="Quruq yerlar"
            subtitle="Investitsiya, qurilish va fermerlik uchun yer uchastkalari."
            seeAllHref="/elonlar/quruq-yer"
            listings={quruqYerListings}
            loading={homeListingsLoading}
            apiError={Boolean(homeListingsError)}
            region={region}
            accent="amber"
          />
          <HomeCategoryListingSection
            title="Ijara"
            subtitle="Oylik va qisqa muddatli ijara e’lonlari — kvartira, hovli va boshqa turlar."
            seeAllHref="/elonlar/ijara"
            listings={ijaraListings}
            loading={homeListingsLoading}
            apiError={Boolean(homeListingsError)}
            region={region}
            accent="blue"
          />
        </div>

        <div className="border-t border-gray-100 pb-10 pt-8 lg:pb-12 lg:pt-10">
          <ReelsSection limit={8} showMoreLink />
        </div>
          </>
        ) : null}

        {navTab === 'fav' ? <FavoritesSection /> : null}

        {navTab !== 'home' && navTab !== 'fav' ? (
          <section className="flex min-h-[40dvh] flex-col items-center justify-center px-5 py-16 text-center lg:px-0">
            <p className="text-lg font-semibold text-gray-800">
              {navItems.find((n) => n.id === navTab)?.label}
            </p>
            <p className="mt-2 max-w-sm text-[14px] text-gray-500">
              Bu bo‘lim tez orada ishga tushadi.
            </p>
          </section>
        ) : null}
          </div>
        </div>
        )}

        {navTab === 'home' ? (
          <footer className="px-5 pb-28 pt-2 lg:hidden" aria-label="Ijtimoiy tarmoqlar va aloqa">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Ijtimoiy tarmoqlarimiz
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#f5f6fa] px-3 py-2 text-[13px] font-semibold text-gray-800 transition hover:bg-[#e8f1fe]"
                  >
                    <Icon className="size-4 text-[#1a73e8]" strokeWidth={2.2} />
                    {label}
                  </a>
                ))}
              </div>
              <a
                href={`tel:${CONTACT_PHONE.replace(/\s/g, '')}`}
                className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-[#1a73e8]"
              >
                <PhoneCall className="size-4.5" strokeWidth={2.2} />
                {CONTACT_PHONE}
              </a>
            </div>
          </footer>
        ) : null}

        {/* Filtr paneli: mobil — pastdan sheet, desktop — o‘ngdan drawer */}
        {filterOpen ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-[1100] bg-black/45 backdrop-blur-[2px]"
              aria-label="Filtrni yopish"
              onClick={() => setFilterOpen(false)}
            />
            <div
              className="fixed inset-x-0 bottom-0 z-[1110] flex max-h-[min(92dvh,720px)] flex-col rounded-t-[28px] bg-white shadow-[0_-8px_40px_rgba(15,23,42,0.15)] lg:inset-y-4 lg:left-auto lg:right-4 lg:max-h-none lg:w-full lg:max-w-[400px] lg:rounded-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="filter-title"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 id="filter-title" className="text-lg font-bold text-gray-900">
                  Filtrlar
                </h2>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-600 transition hover:bg-gray-200"
                  aria-label="Yopish"
                  onClick={() => setFilterOpen(false)}
                >
                  <X className="size-5" strokeWidth={2} />
                </button>
              </div>

              <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Bitim turi</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { v: 'all' as const, l: 'Hammasi' },
                        { v: 'ijara' as const, l: 'Ijara' },
                        { v: 'sotuv' as const, l: 'Sotuv' },
                      ] as const
                    ).map(({ v, l }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, dealType: v }))}
                        className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                          filters.dealType === v
                            ? 'bg-[#1a73e8] text-white'
                            : 'bg-[#f5f6fa] text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Mulk turi</p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(({ id, label }) => {
                      const on = filters.typeIds.includes(id)
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            setFilters((f) => ({
                              ...f,
                              typeIds: on
                                ? f.typeIds.filter((x) => x !== id)
                                : [...f.typeIds, id],
                            }))
                          }
                          className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                            on
                              ? 'border-[#1a73e8] bg-[#e8f1fe] text-[#1a73e8]'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Narx (USD)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Dan</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="0"
                        value={filters.priceMin}
                        onChange={(e) => setFilters((f) => ({ ...f, priceMin: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] text-gray-900 outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Gacha</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="∞"
                        value={filters.priceMax}
                        onChange={(e) => setFilters((f) => ({ ...f, priceMax: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] text-gray-900 outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-[11px] text-gray-400">
                    Ijara uchun oylik, sotuv uchun umumiy narx.
                  </p>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Xonalar soni</p>
                  <div className="flex flex-wrap gap-2">
                    {ROOM_OPTIONS.map((r) => {
                      const on = filters.rooms.includes(r)
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            setFilters((f) => ({
                              ...f,
                              rooms: on ? f.rooms.filter((x) => x !== r) : [...f.rooms, r],
                            }))
                          }
                          className={`min-w-[2.75rem] rounded-xl px-3 py-2 text-[14px] font-bold transition ${
                            on
                              ? 'bg-[#1a73e8] text-white'
                              : 'bg-[#f5f6fa] text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {r}
                        </button>
                      )
                    })}
                  </div>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Maydon (m²)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Dan</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="0"
                        value={filters.areaMin}
                        onChange={(e) => setFilters((f) => ({ ...f, areaMin: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Gacha</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="—"
                        value={filters.areaMax}
                        onChange={(e) => setFilters((f) => ({ ...f, areaMax: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                  </div>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Qavat</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Dan</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="1"
                        value={filters.floorMin}
                        onChange={(e) => setFilters((f) => ({ ...f, floorMin: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-medium text-gray-400">Gacha</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="25"
                        value={filters.floorMax}
                        onChange={(e) => setFilters((f) => ({ ...f, floorMax: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] px-3 py-2.5 text-[15px] outline-none ring-[#1a73e8] focus:border-[#1a73e8] focus:ring-2"
                      />
                    </label>
                  </div>
                </section>

                <section className="mb-6">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Mebel</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { v: 'any' as const, l: 'Farqi yo‘q' },
                        { v: 'yes' as const, l: 'Jihozlangan' },
                        { v: 'no' as const, l: 'Bo‘sh' },
                      ] as const
                    ).map(({ v, l }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, furnished: v }))}
                        className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                          filters.furnished === v
                            ? 'bg-[#1a73e8] text-white'
                            : 'bg-[#f5f6fa] text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="mb-2">
                  <p className="mb-3 text-[13px] font-semibold text-gray-500">Uy holati</p>
                  <div className="flex flex-col gap-2">
                    {(
                      [
                        { v: 'any' as const, l: 'Farqi yo‘q' },
                        { v: 'cosmetic' as const, l: 'Kosmetik remont kerak' },
                        { v: 'good' as const, l: 'Yaxshi holatda' },
                        { v: 'new' as const, l: 'Yangi remont / yangi' },
                      ] as const
                    ).map(({ v, l }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, condition: v }))}
                        className={`rounded-xl border px-4 py-3 text-left text-[14px] font-semibold transition ${
                          filters.condition === v
                            ? 'border-[#1a73e8] bg-[#e8f1fe] text-[#1a73e8]'
                            : 'border-gray-200 text-gray-800 hover:border-gray-300'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex gap-3">
                  <button
                    type="button"
                    className="flex-1 rounded-2xl border-2 border-gray-200 py-3.5 text-[15px] font-bold text-gray-800 transition hover:bg-gray-50"
                    onClick={() => setFilters(emptyFilters())}
                  >
                    Tozalash
                  </button>
                  <button
                    type="button"
                    className="flex-[1.2] rounded-2xl bg-[#1a73e8] py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-[#1557b8] active:scale-[0.99]"
                    onClick={() => setFilterOpen(false)}
                  >
                    Qo‘llash
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {/* Bottom nav — faqat mobil / planshet */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-[60] pb-0 pt-0 lg:hidden"
          aria-label="Asosiy navigatsiya"
        >
          <div className="w-full">
            <div className="flex items-stretch justify-between gap-0.5 bg-white px-2 py-2.5 shadow-[0_-4px_24px_rgba(15,23,42,0.08),0_8px_32px_rgba(15,23,42,0.06)]">
              {navItems.map(({ id, label, Icon }) => {
                const active = navTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavTab(id)}
                    className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1 transition active:scale-95 ${
                      active ? 'text-[#1a73e8]' : 'text-gray-400'
                    }`}
                  >
                    <span className="flex h-2 w-full items-end justify-center" aria-hidden>
                      {active ? (
                        <span className="size-1.5 rounded-full bg-[#1a73e8]" />
                      ) : null}
                    </span>
                    <Icon className="size-[22px]" strokeWidth={active ? 2.5 : 2} />
                    <span className="max-w-[4.5rem] truncate text-[10px] font-semibold leading-tight">
                      {label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </nav>

        <NotificationsPanel
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
          notifications={notifications}
          onUpdate={setNotifications}
          onMarkRead={(id) => {
            const n = id ? Number(id) : undefined
            void markNotificationRead(n)
          }}
        />
      </div>
    </div>
  )
}
