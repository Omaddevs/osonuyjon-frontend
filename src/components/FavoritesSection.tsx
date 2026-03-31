import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Star } from 'lucide-react'
import { fetchFavoriteListings } from '../api/listingsApi'
import EmptyListingsState from './EmptyListingsState'
import ListingFavoriteButton from './ListingFavoriteButton'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../hooks/useFavorites'
import { getAuthToken } from '../lib/authToken'
import type { PropertyListing } from '../data/listings'

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80&auto=format&fit=crop'

export default function FavoritesSection() {
  const { user } = useAuth()
  const { favoriteIds } = useFavorites()
  const [items, setItems] = useState<PropertyListing[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const idsKey = favoriteIds.join(',')

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!getAuthToken()) {
        setItems([])
        setLoadError(null)
        setLoading(false)
        return
      }
      setLoading(true)
      setLoadError(null)
      try {
        const list = await fetchFavoriteListings()
        if (!cancelled) setItems(list)
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([])
          setLoadError(e instanceof Error ? e.message : 'Yuklashda xatolik')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [idsKey, user?.id])

  return (
    <section className="px-5 pb-10 pt-2 lg:px-0 lg:pb-12 lg:pt-4">
      <h2 className="mb-1 text-xl font-bold tracking-tight text-gray-900 lg:text-2xl">
        Sevimlilar
      </h2>
      <p className="mb-6 text-[14px] text-gray-500">
        {getAuthToken()
          ? "Yurak bosilgan e'lonlar shu yerda saqlanadi."
          : "Sevimlilarga qo'shish uchun avval tizimga kiring."}
      </p>

      {loadError ? (
        <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-[13px] text-amber-900">
          {loadError}
        </p>
      ) : null}

      {loading ? (
        <p className="text-[14px] text-gray-500">Yuklanmoqda…</p>
      ) : null}

      {!loading && favoriteIds.length === 0 ? (
        <EmptyListingsState />
      ) : null}

      {!loading && favoriteIds.length > 0 && items.length === 0 && !loadError ? (
        <p className="text-[14px] text-gray-500">
          Saqlangan e&apos;lonlar topilmadi yoki olib tashlangan.
        </p>
      ) : null}

      {!loading && items.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <div key={p.id} className="relative">
              <Link to={`/mulk/${p.id}`} className="block text-inherit no-underline">
                <article className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] transition hover:shadow-[0_12px_36px_rgba(15,23,42,0.12)]">
                  <div className="relative aspect-[5/3] w-full overflow-hidden">
                    <img
                      src={p.images[0] ?? PLACEHOLDER}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    {p.vip ? (
                      <span className="absolute left-3 top-3 inline-flex items-center rounded-md bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950 shadow-md ring-1 ring-amber-500/35">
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
                    <h3 className="text-[16px] font-bold leading-snug text-gray-900">{p.title}</h3>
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
      ) : null}
    </section>
  )
}
