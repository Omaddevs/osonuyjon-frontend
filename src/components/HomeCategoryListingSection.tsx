import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Star } from 'lucide-react'
import EmptyListingsState from './EmptyListingsState'
import ListingFavoriteButton from './ListingFavoriteButton'
import type { PropertyListing } from '../data/listings'

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&auto=format&fit=crop'

export type HomeCategoryAccent = 'blue' | 'emerald' | 'violet' | 'amber' | 'slate'

const ACCENT_STYLES: Record<
  HomeCategoryAccent,
  { bar: string; title: string; link: string }
> = {
  slate: {
    bar: 'from-slate-600 via-stone-500 to-amber-200',
    title: 'text-gray-900',
    link: 'text-slate-700',
  },
  blue: {
    bar: 'from-[#1a73e8] via-sky-500 to-cyan-400',
    title: 'text-gray-900',
    link: 'text-[#1a73e8]',
  },
  emerald: {
    bar: 'from-emerald-600 via-teal-500 to-cyan-400',
    title: 'text-gray-900',
    link: 'text-emerald-700',
  },
  violet: {
    bar: 'from-violet-600 via-indigo-500 to-fuchsia-400',
    title: 'text-gray-900',
    link: 'text-violet-700',
  },
  amber: {
    bar: 'from-amber-600 via-orange-500 to-yellow-400',
    title: 'text-gray-900',
    link: 'text-amber-800',
  },
}

type Props = {
  title: string
  subtitle?: string
  seeAllHref: string
  listings: PropertyListing[]
  loading: boolean
  apiError: boolean
  region: string
  accent: HomeCategoryAccent
  /** sm: grid ustunlari — mobil karusel */
  gridClass?: string
}

export default function HomeCategoryListingSection({
  title,
  subtitle,
  seeAllHref,
  listings,
  loading,
  apiError,
  region,
  accent,
  gridClass = 'sm:grid-cols-2 lg:gap-6 xl:grid-cols-4',
}: Props) {
  const a = ACCENT_STYLES[accent]
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrollIdx, setScrollIdx] = useState(0)
  const [canScroll, setCanScroll] = useState(false)

  const syncScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    const maxScroll = Math.max(0, scrollWidth - clientWidth)
    setCanScroll(maxScroll > 8)
    if (maxScroll <= 0) {
      setScrollIdx(0)
      return
    }
    const n = listings.length
    const t = scrollLeft / maxScroll
    setScrollIdx(Math.min(Math.max(n - 1, 0), Math.round(t * Math.max(n - 1, 0))))
  }, [listings.length])

  useEffect(() => {
    syncScroll()
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', syncScroll, { passive: true })
    const ro = new ResizeObserver(syncScroll)
    ro.observe(el)
    window.addEventListener('resize', syncScroll)
    return () => {
      el.removeEventListener('scroll', syncScroll)
      ro.disconnect()
      window.removeEventListener('resize', syncScroll)
    }
  }, [syncScroll, listings.length])

  return (
    <section className="pb-10">
      <div className="mb-5 flex items-end justify-between gap-3 px-5 lg:px-0">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`mt-1 h-10 w-1 shrink-0 rounded-full bg-gradient-to-b ${a.bar} shadow-sm`}
            aria-hidden
          />
          <div>
            <h2 className={`text-xl font-bold tracking-tight lg:text-2xl ${a.title}`}>
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-gray-500 lg:text-[14px]">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        <Link
          to={seeAllHref}
          className={`shrink-0 whitespace-nowrap text-[14px] font-semibold transition hover:opacity-80 active:opacity-70 ${a.link}`}
        >
          Barchasini ko&apos;rish
        </Link>
      </div>

      {loading ? (
        <div className="px-5 py-12 text-center text-[14px] text-gray-500 lg:px-0">
          Yuklanmoqda…
        </div>
      ) : apiError ? null : listings.length === 0 ? (
        <div className="px-5 lg:px-0">
          <EmptyListingsState />
        </div>
      ) : (
        <div
          ref={scrollRef}
          className={`no-scrollbar flex gap-4 overflow-x-auto px-5 pb-1 sm:grid sm:overflow-visible lg:px-0 ${gridClass}`}
        >
          {listings.map((p) => (
            <div
              key={p.id}
              className="relative w-[min(280px,calc(100vw-2.5rem))] shrink-0 sm:w-full sm:shrink"
            >
              <Link to={`/mulk/${p.id}`} className="block text-inherit no-underline">
                <article className="group h-full overflow-hidden rounded-[18px] border border-gray-100/80 bg-white shadow-[0_8px_28px_rgba(15,23,42,0.07)] transition hover:border-gray-200/90 hover:shadow-[0_14px_40px_rgba(15,23,42,0.11)] active:scale-[0.99]">
                  <div className="relative aspect-[5/3] w-full overflow-hidden">
                    <img
                      src={p.images[0] ?? PLACEHOLDER}
                      alt=""
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-80" />
                    {p.vip ? (
                      <span
                        className="absolute left-3 top-3 inline-flex items-center rounded-md bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950 shadow-md ring-1 ring-amber-500/35"
                        aria-label="VIP e&apos;lon"
                      >
                        VIP
                      </span>
                    ) : null}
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
                    <h3 className="text-[16px] font-bold leading-snug text-gray-900">{p.title}</h3>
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
      {canScroll ? (
        <div className="flex justify-center gap-1.5 px-5 pb-1 pt-2 sm:hidden" aria-label={`${title} scroll holati`}>
          {listings.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ease-out ${
                i === scrollIdx
                  ? 'w-6 bg-[#1a73e8] shadow-[0_0_10px_rgba(26,115,232,0.45)]'
                  : 'w-1.5 bg-[#c5d3eb]'
              }`}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
