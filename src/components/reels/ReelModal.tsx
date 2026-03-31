import { useEffect } from 'react'
import { X } from 'lucide-react'
import { youtubeEmbedSrc } from '../../data/reels'

type Props = {
  open: boolean
  videoId: string | null
  title: string
  onClose: () => void
}

export default function ReelModal({ open, videoId, title, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open || !videoId) return null

  const src = youtubeEmbedSrc(videoId)

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
        aria-label="Yopish"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-4xl transition-opacity duration-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute -right-1 -top-12 flex size-11 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20 sm:right-0 sm:top-0 sm:-translate-y-14"
          aria-label="Yopish"
        >
          <X className="size-6" strokeWidth={2} />
        </button>
        <div className="overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10">
          <div className="relative aspect-video w-full">
            <iframe
              title={title}
              src={src}
              className="absolute inset-0 size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-center text-sm font-medium text-white/90 sm:text-base">
          {title}
        </p>
      </div>
    </div>
  )
}
