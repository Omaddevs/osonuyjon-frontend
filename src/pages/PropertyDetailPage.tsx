import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bath,
  Bed,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Square,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react'
import {
  fetchProperty,
  fetchReviews,
  postReview,
  postReviewHelpful,
  type ApiReview,
} from '../api/listingsApi'
import type { PropertyListing } from '../data/listings'
import { getAuthToken } from '../lib/authToken'
import { useFavoriteState } from '../hooks/useFavorites'

type TabId = 'about' | 'gallery' | 'reviews'

const TABS: { id: TabId; label: string }[] = [
  { id: 'about', label: 'Haqida' },
  { id: 'gallery', label: 'Galereya' },
  { id: 'reviews', label: 'Sharhlar' },
]

const PLACEHOLDER =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80&auto=format&fit=crop'

function formatReviewDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('uz-UZ', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

function MyReviewNotice({ rating }: { rating: number }) {
  return (
    <p className="mt-4 rounded-xl bg-white/90 px-3 py-3 text-[14px] leading-relaxed text-gray-800 ring-1 ring-[#cfe4fc]">
      <span className="mr-1 inline-flex items-center gap-0.5 align-middle">
        {Array.from({ length: 5 }).map((_, i) => {
          const on = i < rating
          return (
            <Star
              key={i}
              className={`size-4 ${
                on
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-amber-400 stroke-amber-400'
              }`}
              strokeWidth={on ? 0 : 1.5}
            />
          )
        })}
      </span>
      Siz bu e&apos;longa <strong>{rating}</strong> yulduz bilan allaqachon baho
      bergansiz. Endi izohni xohlagan payt yangilab yuborishingiz mumkin.
    </p>
  )
}

const CATEGORY_FALLBACK = 'kvartira' as const

function normalizePropertyListing(p: PropertyListing): PropertyListing {
  const images = Array.isArray(p.images) ? p.images.filter(Boolean) : []
  const cat = p.categoryId
  const categoryId =
    cat === 'uylar' ||
    cat === 'ijara' ||
    cat === 'hovli' ||
    cat === 'kvartira' ||
    cat === 'dacha' ||
    cat === 'mehmonxona' ||
    cat === 'quruq-yer'
      ? cat
      : CATEGORY_FALLBACK

  return {
    ...p,
    id: String(p.id ?? ''),
    title: String(p.title ?? ''),
    type: String(p.type ?? ''),
    categoryId,
    vip: Boolean(p.vip),
    rating: String(p.rating ?? '0'),
    reviewCount: Number(p.reviewCount ?? 0),
    viewsCount: p.viewsCount !== undefined ? Number(p.viewsCount) : 0,
    district: String(p.district ?? ''),
    region: String(p.region ?? ''),
    addressLine: String(p.addressLine ?? ''),
    price: String(p.price ?? ''),
    priceLabel: String(p.priceLabel ?? ''),
    images,
    moreGalleryCount: Number(p.moreGalleryCount ?? 0),
    beds: Number(p.beds ?? 0),
    baths: Number(p.baths ?? 0),
    areaM2: Number(p.areaM2 ?? 0),
    description: typeof p.description === 'string' ? p.description : '',
    agent: {
      name: String(p.agent?.name ?? "E'lon beruvchi"),
      avatar: String(p.agent?.avatar ?? PLACEHOLDER),
      phone: String(p.agent?.phone ?? ''),
    },
    myReview:
      p.myReview &&
      typeof p.myReview === 'object' &&
      'id' in p.myReview &&
      'rating' in p.myReview
        ? {
            id: Number((p.myReview as { id: number }).id),
            rating: Number((p.myReview as { rating: number }).rating),
          }
        : p.myReview === null
          ? null
          : undefined,
  }
}

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [property, setProperty] = useState<PropertyListing | null>(null)
  const [detailLoad, setDetailLoad] = useState<'loading' | 'ok' | 'err'>('loading')
  const [reviews, setReviews] = useState<ApiReview[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [loadMoreUrl, setLoadMoreUrl] = useState<string | null>(null)

  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [reviewSubmitError, setReviewSubmitError] = useState<string | null>(null)
  const [reviewSending, setReviewSending] = useState(false)

  const [mainIdx, setMainIdx] = useState(0)
  const [tab, setTab] = useState<TabId>('about')
  const [descOpen, setDescOpen] = useState(false)
  const { isFavorite: saved, toggleFavorite: toggleSaved } = useFavoriteState(id)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!id) {
      setDetailLoad('err')
      return
    }
    let cancelled = false
    setDetailLoad('loading')
    fetchProperty(id)
      .then((p) => {
        if (!cancelled) {
          setProperty(p)
          setDetailLoad('ok')
          setMainIdx(0)
        }
      })
      .catch(() => {
        if (!cancelled) setDetailLoad('err')
      })
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!id || detailLoad !== 'ok') return
    let cancelled = false
    setReviewsLoading(true)
    fetchReviews(id, 1)
      .then((r) => {
        if (!cancelled) {
          setReviews(r.results)
          setLoadMoreUrl(r.next)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReviews([])
          setLoadMoreUrl(null)
        }
      })
      .finally(() => {
        if (!cancelled) setReviewsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, detailLoad])

  const listing = useMemo(() => {
    if (!property) return null
    try {
      return normalizePropertyListing(property)
    } catch {
      return null
    }
  }, [property])

  useEffect(() => {
    if (lightboxIndex === null) return
    const imgs =
      listing?.images && listing.images.length > 0 ? listing.images : [PLACEHOLDER]
    const galleryLen = imgs.length
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) =>
          i !== null && i < galleryLen - 1 ? i + 1 : i,
        )
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [lightboxIndex, listing])

  useEffect(() => {
    if (!listing) return
    const n =
      listing.images.length > 0 ? listing.images.length : 1
    if (mainIdx >= n) setMainIdx(0)
  }, [listing, mainIdx])

  const refreshProperty = useCallback(() => {
    if (!id) return
    fetchProperty(id)
      .then(setProperty)
      .catch(() => {
        /* ignore */
      })
  }, [id])

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: property?.title,
          text: property?.title,
          url,
        })
      } else {
        await navigator.clipboard.writeText(url)
      }
    } catch {
      /* ignore */
    }
  }

  const submitReview = async () => {
    if (!id) return
    const token = getAuthToken()
    if (!token) {
      navigate('/kirish')
      return
    }
    setReviewSubmitError(null)
    setReviewSending(true)
    try {
      const ratingToSend = listing?.myReview?.rating ?? newRating
      const created = await postReview(id, {
        rating: ratingToSend,
        comment: newComment.trim(),
      })
      setReviews((prev) => [created, ...prev.filter((x) => x.id !== created.id)])
      setNewComment('')
      setNewRating(5)
      refreshProperty()
    } catch (e) {
      setReviewSubmitError(e instanceof Error ? e.message : 'Yuborishda xatolik')
    } finally {
      setReviewSending(false)
    }
  }

  const onHelpful = async (reviewId: number) => {
    if (!id) return
    if (!getAuthToken()) {
      setReviewSubmitError("Foydali deb belgilash uchun kiring.")
      return
    }
    setReviewSubmitError(null)
    try {
      const res = await postReviewHelpful(id, reviewId)
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, helpfulCount: res.helpfulCount, isHelpful: res.isHelpful }
            : r,
        ),
      )
    } catch (e) {
      setReviewSubmitError(e instanceof Error ? e.message : 'Xatolik')
    }
  }

  const loadMoreReviews = async () => {
    if (!id || !loadMoreUrl) return
    setReviewsLoading(true)
    try {
      const res = await fetch(loadMoreUrl, {
        headers: getAuthToken()
          ? { Authorization: `Token ${getAuthToken()}` }
          : {},
      })
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as {
        results: ApiReview[]
        next: string | null
      }
      setReviews((prev) => [...prev, ...data.results])
      setLoadMoreUrl(data.next)
    } catch {
      /* ignore */
    } finally {
      setReviewsLoading(false)
    }
  }

  if (detailLoad === 'loading') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-gray-600">Yuklanmoqda…</p>
      </div>
    )
  }

  if (detailLoad === 'err' || !property || !listing) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-center text-gray-600">
          E&apos;lon topilmadi yoki serverga ulanib bo&apos;lmadi.
        </p>
        <Link
          to="/"
          className="rounded-xl bg-[#1a73e8] px-6 py-3 text-[15px] font-bold text-white"
        >
          Bosh sahifaga
        </Link>
      </div>
    )
  }

  const images = listing.images.length > 0 ? listing.images : [PLACEHOLDER]
  const mainImage = images[mainIdx] ?? images[0]
  const thumbs = images.slice(0, 4)
  const showMoreBadge =
    thumbs.length > 0 && listing.moreGalleryCount > 0 && thumbs.length >= 3

  const shortDesc =
    listing.description.length > 120 && !descOpen
      ? `${listing.description.slice(0, 120)}…`
      : listing.description

  const galleryLen = images.length
  const loggedIn = Boolean(getAuthToken())

  return (
    <div className="min-h-dvh bg-white pb-28 lg:pb-24">
      <div className="relative mx-auto max-w-3xl px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4 sm:pt-4 lg:px-6 lg:pt-6">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-gray-100 shadow-[0_8px_32px_rgba(15,23,42,0.1)] ring-1 ring-black/[0.06] sm:aspect-[16/10] sm:max-h-[min(52vh,420px)]">
          <img
            src={mainImage}
            alt=""
            className="size-full object-cover"
          />
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-black/55 via-transparent to-black/20" />

          <div className="absolute left-0 right-0 top-0 z-10 flex items-start justify-between p-3 sm:p-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex size-11 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-md backdrop-blur-sm transition active:scale-95"
              aria-label="Orqaga"
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleShare()}
                className="flex size-11 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-md backdrop-blur-sm transition active:scale-95"
                aria-label="Ulashish"
              >
                <Share2 className="size-[18px]" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => toggleSaved()}
                className="flex size-11 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur-sm transition active:scale-95"
                aria-label="Sevimlilar"
              >
                <Heart
                  className={`size-[18px] ${saved ? 'fill-red-500 text-red-500' : 'text-gray-900'}`}
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>

          <div
            className="absolute left-8 right-8 top-[3.25rem] z-10 flex justify-center gap-1 sm:left-12 sm:right-12 sm:top-[3.75rem]"
            role="tablist"
            aria-label="Rasmlar"
          >
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={mainIdx === i}
                aria-label={`${i + 1}-rasm`}
                onClick={() => setMainIdx(i)}
                className={`h-1 min-h-[4px] min-w-[1.25rem] flex-1 max-w-10 rounded-full transition-all duration-300 ${
                  mainIdx === i
                    ? 'bg-[#1a73e8] shadow-[0_0_12px_rgba(26,115,232,0.55)]'
                    : 'bg-white/55 hover:bg-white/80'
                }`}
              />
            ))}
          </div>

          <div className="absolute bottom-0 left-0 right-0 px-3 pb-3 pt-8 sm:px-4 sm:pb-4">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {thumbs.map((src, i) => {
                const isLastWithBadge = showMoreBadge && i === thumbs.length - 1
                return (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => {
                      setMainIdx(i)
                      if (isLastWithBadge) setTab('gallery')
                    }}
                    className={`relative h-14 w-[4.5rem] shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-16 sm:w-24 ${
                      mainIdx === i ? 'border-white ring-2 ring-[#1a73e8]' : 'border-white/80 opacity-90'
                    }`}
                  >
                    <img src={src} alt="" className="size-full object-cover" />
                    {isLastWithBadge ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-bold text-white">
                        +{listing.moreGalleryCount}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 pb-6 pt-4 sm:px-6 sm:pt-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#e8f1fe] px-3 py-1 text-[12px] font-semibold text-[#1a73e8]">
            {listing.type}
          </span>
          <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[14px] text-gray-600">
            <span className="flex items-center gap-1">
              <Eye className="size-4 text-gray-400" strokeWidth={2} />
              <span className="text-gray-700">
                {listing.viewsCount?.toLocaleString('uz-UZ') ?? '0'} ko&apos;rilgan
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-amber-400 text-amber-400" strokeWidth={0} />
              <span className="font-semibold text-gray-900">{listing.rating}</span>
              <span className="text-gray-400">
                ({listing.reviewCount} sharh)
              </span>
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-bold leading-tight tracking-tight text-gray-900 sm:text-[26px]">
          {listing.title}
        </h1>
        <p className="mt-2 flex items-start gap-2 text-[14px] leading-relaxed text-gray-500">
          <MapPin className="mt-0.5 size-4 shrink-0 text-[#1a73e8]" strokeWidth={2} />
          <span>
            {listing.addressLine}, {listing.district}, {listing.region}
          </span>
        </p>

        <section
          className="mt-6 rounded-2xl border border-[#cfe4fc] bg-gradient-to-br from-[#f0f7ff] to-white p-4 shadow-sm sm:p-5"
          aria-labelledby="review-form-heading"
        >
          <h2
            id="review-form-heading"
            className="text-[16px] font-bold tracking-tight text-gray-900"
          >
            Bahoyingiz va sharhingiz
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-gray-600">
            Yulduzcha bilan 1–5 gacha baholang, ixtiyoriy ravishda fikringizni yozing.
          </p>

          {listing.myReview ? <MyReviewNotice rating={listing.myReview.rating} /> : null}
          {!loggedIn ? (
            <p className="mt-3 text-[13px] text-gray-600">
              Baho va sharhni yozishingiz mumkin.{' '}
              <span className="font-semibold text-[#1a73e8]">
                Saqlashni bossangiz tizimga kirish/ro‘yxatdan o‘tish so‘raladi.
              </span>
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-0.5" role="group" aria-label="Yulduzcha baho">
              {Array.from({ length: 5 }).map((_, i) => {
                const effectiveRating = listing.myReview?.rating ?? newRating
                const filled = i < effectiveRating
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`${i + 1} yulduz`}
                    aria-pressed={filled}
                    disabled={Boolean(listing.myReview)}
                    onClick={() => setNewRating(i + 1)}
                    className="rounded-xl p-1.5 transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <Star
                      className={`size-9 sm:size-10 ${
                        filled
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-transparent text-amber-400 stroke-amber-400'
                      }`}
                      strokeWidth={filled ? 0 : 1.75}
                    />
                  </button>
                )
              })}
            </div>
            <span className="text-[15px] font-semibold tabular-nums text-gray-800">
              {listing.myReview?.rating ?? newRating} / 5
            </span>
          </div>
          <label
            htmlFor="detail-review-comment"
            className="mt-4 block text-[13px] font-medium text-gray-700"
          >
            Sharh matni (ixtiyoriy)
          </label>
          <textarea
            id="detail-review-comment"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Masalan: joylashuv, mulk holati, egasi bilan aloqa…"
            rows={3}
            className="mt-1.5 w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-[14px] text-gray-900 outline-none ring-[#1a73e8] placeholder:text-gray-400 focus:ring-2"
          />
          {reviewSubmitError ? (
            <p className="mt-2 text-[13px] text-red-600">{reviewSubmitError}</p>
          ) : null}
          <button
            type="button"
            disabled={reviewSending}
            onClick={() => void submitReview()}
            className="mt-3 w-full rounded-xl bg-[#1a73e8] py-3 text-[15px] font-bold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#1557b8] disabled:opacity-60 sm:w-auto sm:px-8"
          >
            {reviewSending
              ? 'Yuborilmoqda…'
              : listing.myReview
                ? 'Izohni yangilash'
                : 'Bahoni va sharhni yuborish'}
          </button>
        </section>

        <div className="mt-8 border-b border-gray-100">
          <div
            className="flex w-full gap-5 sm:justify-start sm:gap-10 lg:gap-14"
            role="tablist"
            aria-label="Bo‘limlar"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative min-h-[48px] min-w-0 flex-1 touch-manipulation px-2 pb-3 pt-2 text-center text-[15px] font-semibold transition sm:min-h-0 sm:w-auto sm:flex-none sm:px-4 sm:pb-3 sm:pt-1 ${
                  tab === t.id ? 'text-[#1a73e8]' : 'text-gray-400 active:text-gray-600 sm:hover:text-gray-600'
                }`}
              >
                <span className="inline-block leading-snug">{t.label}</span>
                {tab === t.id ? (
                  <span className="absolute bottom-0 left-1/2 h-[3px] w-[min(100%,4.5rem)] -translate-x-1/2 rounded-full bg-[#1a73e8] sm:left-0 sm:w-full sm:translate-x-0" />
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {tab === 'about' ? (
            <>
              <div className="mb-8 flex justify-between gap-4 rounded-2xl bg-[#f8fafc] px-4 py-5 sm:px-6">
                <div className="flex flex-1 flex-col items-center gap-2 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-[#e8f1fe] text-[#1a73e8]">
                    <Bed className="size-5" strokeWidth={2} />
                  </span>
                  <span className="text-[13px] font-bold text-gray-900">
                    {listing.beds} yotoqxona
                  </span>
                </div>
                <div className="flex flex-1 flex-col items-center gap-2 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-[#e8f1fe] text-[#1a73e8]">
                    <Bath className="size-5" strokeWidth={2} />
                  </span>
                  <span className="text-[13px] font-bold text-gray-900">
                    {listing.baths} hammom
                  </span>
                </div>
                <div className="flex flex-1 flex-col items-center gap-2 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-[#e8f1fe] text-[#1a73e8]">
                    <Square className="size-5" strokeWidth={2} />
                  </span>
                  <span className="text-[13px] font-bold text-gray-900">
                    {listing.areaM2} m²
                  </span>
                </div>
              </div>

              <h2 className="text-[17px] font-bold text-gray-900">Tavsif</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-gray-600">
                {shortDesc}
                {listing.description.length > 120 ? (
                  <>
                    {' '}
                    <button
                      type="button"
                      onClick={() => setDescOpen((o) => !o)}
                      className="font-semibold text-[#1a73e8] hover:underline"
                    >
                      {descOpen ? 'Yig‘ish' : 'Batafsil'}
                    </button>
                  </>
                ) : null}
              </p>

              <h2 className="mb-3 mt-8 text-[17px] font-bold text-gray-900">
                E&apos;lon beruvchi
              </h2>
              <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <img
                  src={listing.agent.avatar}
                  alt=""
                  className="size-14 shrink-0 rounded-full object-cover ring-2 ring-[#e8f1fe]"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900">{listing.agent.name}</p>
                  <p className="text-[13px] text-gray-500">Rieltor</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <a
                    href={`sms:${listing.agent.phone.replace(/\s/g, '')}`}
                    className="flex size-11 items-center justify-center rounded-full bg-[#1a73e8] text-white shadow-sm transition active:scale-95"
                    aria-label="Xabar yuborish"
                  >
                    <MessageCircle className="size-5" strokeWidth={2} />
                  </a>
                  <a
                    href={`tel:${listing.agent.phone.replace(/\s/g, '')}`}
                    className="flex size-11 items-center justify-center rounded-full bg-[#e8f1fe] text-[#1a73e8] transition active:scale-95"
                    aria-label="Qo‘ng‘iroq qilish"
                  >
                    <Phone className="size-5" strokeWidth={2} />
                  </a>
                </div>
              </div>
            </>
          ) : null}

          {tab === 'gallery' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-gray-100 transition active:scale-[0.98]"
                  aria-label={`Rasmni kattalashtirish: ${i + 1} / ${galleryLen}`}
                >
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          {tab === 'reviews' ? (
            <div className="space-y-6">
              <p className="text-[14px] leading-relaxed text-gray-600">
                Baho va sharh qoldirish uchun yuqoridagi{' '}
                <strong className="text-gray-800">«Bahoyingiz va sharhingiz»</strong> blokidan
                foydalaning.
              </p>

              {reviewsLoading && reviews.length === 0 ? (
                <p className="text-[14px] text-gray-500">Sharhlar yuklanmoqda…</p>
              ) : null}

              <ul className="space-y-4">
                {reviews.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-2xl border border-gray-100 bg-[#fafbfc] p-4"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-gray-900">
                        {r.userName}
                        {r.verified ? (
                          <span className="ml-1.5 rounded bg-[#e8f1fe] px-1.5 py-0.5 text-[10px] font-bold text-[#1a73e8]">
                            Tasdiqlangan
                          </span>
                        ) : null}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const rFilled = i < r.rating
                          return (
                            <Star
                              key={i}
                              className={`size-3.5 ${
                                rFilled
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-transparent text-amber-400 stroke-amber-400'
                              }`}
                              strokeWidth={rFilled ? 0 : 1.5}
                            />
                          )
                        })}
                      </div>
                    </div>
                    {r.comment ? (
                      <p className="text-[14px] leading-relaxed text-gray-600">
                        {r.comment}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[12px] text-gray-400">
                        {formatReviewDate(r.createdAt)}
                      </p>
                      <button
                        type="button"
                        disabled={!loggedIn || r.isHelpful}
                        onClick={() => void onHelpful(r.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1 text-[12px] font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        <ThumbsUp className="size-3.5" strokeWidth={2} />
                        Foydali ({r.helpfulCount})
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {loadMoreUrl ? (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    disabled={reviewsLoading}
                    onClick={() => void loadMoreReviews()}
                    className="rounded-full border border-gray-200 bg-white px-5 py-2 text-[14px] font-semibold text-gray-800"
                  >
                    {reviewsLoading ? 'Yuklanmoqda…' : 'Yana sharhlar'}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {lightboxIndex !== null ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95"
          role="dialog"
          aria-modal="true"
          aria-label="Galereya"
        >
          <div className="relative z-30 flex items-center justify-between px-3 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <p className="min-w-0 pl-2 text-[14px] font-semibold text-white/90">
              {lightboxIndex + 1} / {galleryLen}
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
              aria-label="Yopish"
            >
              <X className="size-6" strokeWidth={2} />
            </button>
          </div>

          <button
            type="button"
            className="absolute inset-0 z-0 cursor-default border-0 bg-transparent"
            aria-hidden
            tabIndex={-1}
            onClick={() => setLightboxIndex(null)}
          />

          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-2 sm:px-6">
            <button
              type="button"
              disabled={lightboxIndex <= 0}
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))
              }}
              className="absolute left-1 z-20 flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-25 sm:left-3 sm:size-12"
              aria-label="Oldingi rasm"
            >
              <ChevronLeft className="size-7" strokeWidth={2.5} />
            </button>

            <div
              className="relative z-10 mx-12 flex max-h-[min(78dvh,640px)] w-full max-w-4xl items-center justify-center sm:mx-16"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              role="presentation"
            >
              <img
                src={images[lightboxIndex]}
                alt=""
                className="max-h-[min(78dvh,640px)] w-full object-contain"
              />
            </div>

            <button
              type="button"
              disabled={lightboxIndex >= galleryLen - 1}
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex((i) =>
                  i !== null && i < galleryLen - 1 ? i + 1 : i,
                )
              }}
              className="absolute right-1 z-20 flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-25 sm:right-3 sm:size-12"
              aria-label="Keyingi rasm"
            >
              <ChevronRight className="size-7" strokeWidth={2.5} />
            </button>
          </div>

          <p className="relative z-30 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 text-center text-[13px] text-white/60">
            Yopish uchun fonni yoki ✕ tugmasini bosing
          </p>
        </div>
      ) : null}

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white/95 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-gray-400">Umumiy narxi</p>
            <p className="text-xl font-bold text-[#1a73e8]">
              {listing.price}
              <span className="text-[14px] font-semibold text-gray-500">
                {' '}
                {listing.priceLabel}
              </span>
            </p>
          </div>
          <a
            href={`tel:${listing.agent.phone.replace(/\s/g, '')}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[#1a73e8] px-6 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-[#1557b8] active:scale-[0.98] sm:px-8"
          >
            <Phone className="size-4.5" strokeWidth={2.25} />
            Telefon
          </a>
        </div>
      </div>
    </div>
  )
}
