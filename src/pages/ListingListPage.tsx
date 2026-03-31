import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, MapPin, Star } from 'lucide-react'
import EmptyListingsState from '../components/EmptyListingsState'
import ListingFavoriteButton from '../components/ListingFavoriteButton'
import { fetchListings } from '../api/listingsApi'
import {
  isValidListSlug,
  LIST_PAGE_TITLES,
  type ListSlug,
  type PropertyListing,
} from '../data/listings'

const PAGE_SIZE = 4

const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&auto=format&fit=crop'

function buildPagination(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 1) return [1]
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const set = new Set<number>()
  set.add(1)
  set.add(total)
  set.add(current)
  set.add(current - 1)
  set.add(current + 1)
  const sorted = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | 'ellipsis')[] = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i]! - sorted[i - 1]! > 1) {
      out.push('ellipsis')
    }
    out.push(sorted[i]!)
  }
  return out
}

export default function ListingListPage() {
  const { tur } = useParams<{ tur: string }>()
  const navigate = useNavigate()
  const slug = tur && isValidListSlug(tur) ? (tur as ListSlug) : null

  const [page, setPage] = useState(1)
  const [items, setItems] = useState<PropertyListing[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    const req =
      slug === 'vip'
        ? fetchListings({ vip: true })
        : fetchListings({ category: slug })
    req
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setItems([])
          setLoadError(e instanceof Error ? e.message : 'Yuklashda xatolik')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  const totalPages =
    items.length === 0 ? 0 : Math.max(1, Math.ceil(items.length / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [slug])

  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages)
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages])
  const sliceStart = (safePage - 1) * PAGE_SIZE
  const visible = items.slice(sliceStart, sliceStart + PAGE_SIZE)
  const pagination = buildPagination(safePage, totalPages)
  const canShowMore = safePage < totalPages

  if (!slug) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-gray-600">Bo‘lim topilmadi.</p>
        <Link
          to="/"
          className="rounded-xl bg-[#1a73e8] px-6 py-3 text-[15px] font-bold text-white"
        >
          Bosh sahifaga
        </Link>
      </div>
    )
  }

  const title = LIST_PAGE_TITLES[slug]

  return (
    <div className="min-h-dvh bg-white pb-36">
      <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 px-4 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-800 transition active:scale-95"
            aria-label="Orqaga"
          >
            <ChevronLeft className="size-5" strokeWidth={2.25} />
          </button>
          <h1 className="text-lg font-bold text-gray-900 sm:text-xl">{title}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        {loadError ? (
          <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900">
            {loadError}. Backend ishga tushirilganini tekshiring (masalan:{' '}
            <code className="rounded bg-amber-100 px-1">python manage.py runserver</code>).
          </p>
        ) : null}

        {loading ? (
          <p className="mb-5 text-[14px] text-gray-500">Yuklanmoqda…</p>
        ) : null}

        {!loading && !loadError && items.length === 0 ? (
          <EmptyListingsState />
        ) : null}

        {!loading && items.length > 0 ? (
          <>
        <p className="mb-5 text-[14px] text-gray-500">
          Har bir sahifada <span className="font-semibold text-gray-800">{PAGE_SIZE}</span> ta e’lon.
          Jami: <span className="font-semibold text-[#1a73e8]">{items.length}</span> ta.
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {visible.map((p) => (
            <div key={p.id} className="relative">
              <Link
                to={`/mulk/${p.id}`}
                className="block text-inherit no-underline"
              >
                <article className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] transition hover:shadow-[0_12px_36px_rgba(15,23,42,0.12)]">
                  <div className="relative aspect-[5/3] w-full overflow-hidden">
                    <img
                      src={p.images[0] ?? PLACEHOLDER_IMG}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    {p.vip ? (
                      <span className="absolute left-3 top-3 rounded-md bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950 shadow-md ring-1 ring-amber-500/35">
                        VIP
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#e8f1fe] px-3 py-1 text-[12px] font-semibold text-[#1a73e8]">
                        {p.type}
                      </span>
                      <div className="ml-auto flex items-center gap-1 text-[13px] text-gray-500">
                        <Star className="size-4 fill-amber-400 text-amber-400" strokeWidth={0} />
                        <span className="font-medium">{p.rating}</span>
                      </div>
                    </div>
                    <h2 className="text-[16px] font-bold leading-snug text-gray-900">{p.title}</h2>
                    <p className="flex items-center gap-1.5 text-[13px] text-gray-400">
                      <MapPin className="size-3.5 shrink-0" strokeWidth={2} />
                      {p.district}, {p.region}
                    </p>
                    <p>
                      <span className="text-lg font-bold text-[#1a73e8]">{p.price}</span>
                      <span className="text-[13px] font-medium text-gray-400"> {p.priceLabel}</span>
                    </p>
                  </div>
                </article>
              </Link>
              <ListingFavoriteButton listingId={String(p.id)} />
            </div>
          ))}
        </div>

        {/* Yana ko‘rsatish — keyingi sahifa */}
        {items.length > 0 && canShowMore ? (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-full max-w-md rounded-full border border-gray-200 bg-white py-3.5 text-[15px] font-semibold text-gray-800 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 active:scale-[0.99]"
            >
              Yana ko‘rsatish
            </button>
          </div>
        ) : null}

        {/* Sahifalash */}
        {items.length > 0 && totalPages > 1 ? (
          <nav
            className="mt-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
            aria-label="Sahifalar"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex size-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
              aria-label="Oldingi sahifa"
            >
              <ChevronLeft className="size-5" strokeWidth={2} />
            </button>

            {pagination.map((item, idx) =>
              item === 'ellipsis' ? (
                <span
                  key={`e-${idx}`}
                  className="px-1 text-[15px] font-medium text-gray-400"
                  aria-hidden
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  className={`flex min-w-9 items-center justify-center rounded-full px-2 py-2 text-[14px] font-semibold transition ${
                    item === safePage
                      ? 'bg-[#1a73e8] text-white shadow-md shadow-blue-500/25'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  aria-label={`${item}-sahifa`}
                  aria-current={item === safePage ? 'page' : undefined}
                >
                  {item}
                </button>
              ),
            )}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex size-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
              aria-label="Keyingi sahifa"
            >
              <ChevronRight className="size-5" strokeWidth={2} />
            </button>
          </nav>
        ) : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
