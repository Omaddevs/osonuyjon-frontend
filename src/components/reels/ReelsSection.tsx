import { useCallback, useEffect, useMemo, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Clapperboard, Eye, Heart, MapPin, Play } from 'lucide-react'
import type { Reel, ReelCategory } from '../../data/reels'
import {
  REEL_CATEGORY_LABELS,
  extractYoutubeVideoId,
  fetchReels,
  formatReelViews,
  youtubeThumbnailUrl,
} from '../../data/reels'
import ReelModal from './ReelModal'

const FILTERS: (ReelCategory | 'all')[] = ['all', 'uy', 'kvartira', 'ijara']

type Props = {
  /** Bosh sahifada ko‘rsatiladigan maksimal son */
  limit?: number
  /** Barcha reels sahifasiga havola */
  showMoreLink?: boolean
  className?: string
}

function ReelCardSkeleton() {
  return (
    <div
      className="relative h-[320px] w-[180px] shrink-0 overflow-hidden rounded-2xl bg-gray-100 shadow-[0_4px_24px_rgba(15,23,42,0.06)] ring-1 ring-gray-100"
      aria-hidden
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent reel-skeleton-shimmer" />
    </div>
  )
}

export default function ReelsSection({
  limit,
  showMoreLink = false,
  className = '',
}: Props) {
  const [items, setItems] = useState<Reel[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState<ReelCategory | 'all'>('all')
  const [likes, setLikes] = useState<Record<string, boolean>>({})
  const [modal, setModal] = useState<{ id: string; videoId: string; title: string } | null>(
    null,
  )

  useEffect(() => {
    let cancelled = false
    fetchReels()
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    let r = items
    if (category !== 'all') r = r.filter((x) => x.category === category)
    if (limit != null && limit > 0) r = r.slice(0, limit)
    return r
  }, [items, category, limit])

  const toggleLike = useCallback((e: MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    setLikes((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  const openReel = (reel: Reel) => {
    const vid = extractYoutubeVideoId(reel.video_url)
    if (!vid) return
    setModal({ id: reel.id, videoId: vid, title: reel.title })
  }

  return (
    <section className={`bg-white ${className}`}>
      <div className="mb-4 flex flex-col gap-4 px-5 sm:flex-row sm:items-end sm:justify-between lg:px-0">
        <div className="min-w-0">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
            Video lavhalar
          </p>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            <span className="text-[#246BFB]">OSONUYJOY</span>{' '}
            <span className="text-gray-900">REELS</span>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                category === key
                  ? 'bg-[#246BFB] text-white shadow-sm hover:bg-[#1f5fe0]'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {REEL_CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div
          className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 pt-1 lg:gap-4 lg:px-0"
          style={{
            scrollPaddingLeft: '1.25rem',
          }}
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <ReelCardSkeleton key={i} />)
            : filtered.map((reel) => {
                const vid = extractYoutubeVideoId(reel.video_url)
                if (!vid) return null
                const thumb = youtubeThumbnailUrl(vid)
                const liked = likes[reel.id]
                return (
                  <button
                    key={reel.id}
                    type="button"
                    onClick={() => openReel(reel)}
                    className="group relative h-[320px] w-[min(180px,calc((100vw-2.5rem-12px)/2.2))] shrink-0 snap-start overflow-hidden rounded-2xl bg-white text-left shadow-[0_8px_32px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.04] transition duration-300 ease-out hover:scale-[1.03] hover:shadow-[0_16px_48px_rgba(15,23,42,0.12)] active:scale-[0.99] sm:w-[180px]"
                  >
                    <img
                      src={thumb}
                      alt=""
                      className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition duration-300 group-hover:bg-black/15">
                      <span className="flex size-14 items-center justify-center rounded-full bg-[#246BFB] text-white opacity-95 shadow-[0_8px_24px_rgba(36,107,251,0.55)] ring-2 ring-white/35 transition duration-300 group-hover:scale-110 group-hover:opacity-100 group-hover:shadow-[0_10px_28px_rgba(36,107,251,0.65)]">
                        <Play className="ml-0.5 size-7 fill-white text-white" strokeWidth={0} />
                      </span>
                    </div>
                    <div className="absolute left-2 right-2 top-2 flex items-start justify-between gap-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                        <Eye className="size-3 opacity-90" strokeWidth={2} />
                        {formatReelViews(reel.views)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleLike(e, reel.id)}
                        className={`flex size-9 items-center justify-center rounded-full backdrop-blur-md transition ${
                          liked
                            ? 'bg-rose-500/90 text-white'
                            : 'bg-black/30 text-white hover:bg-black/45'
                        }`}
                        aria-label={liked ? 'Sevimlidan olib tashlash' : 'Sevimlilarga qo‘shish'}
                      >
                        <Heart
                          className="size-[18px]"
                          strokeWidth={2}
                          fill={liked ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 pt-8">
                      <span className="mb-1.5 inline-flex items-center gap-1 rounded-md bg-[#246BFB] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        <MapPin className="size-2.5" strokeWidth={2.5} />
                        {reel.location}
                      </span>
                      <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-white drop-shadow-sm">
                        {reel.title}
                      </h3>
                    </div>
                  </button>
                )
              })}
        </div>
      </div>

      {!loading && filtered.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-gray-500 lg:px-0">
          Bu kategoriyada reels hozircha yo‘q.
        </p>
      ) : null}

      {showMoreLink ? (
        <div className="mt-6 px-5 lg:px-0">
          <Link
            to="/reels"
            className="flex w-full max-w-2xl mx-auto items-center justify-center gap-2.5 rounded-2xl bg-[#246BFB]/10 px-5 py-3.5 text-[15px] font-semibold text-[#246BFB] transition hover:bg-[#246BFB]/15 active:scale-[0.99] sm:py-4"
          >
            <Clapperboard className="size-5 shrink-0" strokeWidth={2} aria-hidden />
            Barcha reelslarni ko&apos;rish
          </Link>
        </div>
      ) : null}

      <ReelModal
        open={modal != null}
        videoId={modal?.videoId ?? null}
        title={modal?.title ?? ''}
        onClose={() => setModal(null)}
      />
    </section>
  )
}
