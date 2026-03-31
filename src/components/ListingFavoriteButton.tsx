import { Heart } from 'lucide-react'
import { useFavorites } from '../hooks/useFavorites'

type Props = {
  listingId: string
  className?: string
  size?: 'sm' | 'md'
}

export default function ListingFavoriteButton({
  listingId,
  className = '',
  size = 'md',
}: Props) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const on = isFavorite(listingId)
  const iconClass = size === 'sm' ? 'size-[18px]' : 'size-[22px]'
  const wrapClass = size === 'sm' ? 'size-9' : 'size-10'

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void toggleFavorite(listingId)
      }}
      className={`absolute right-3 top-3 z-20 flex ${wrapClass} items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition active:scale-95 ${className}`}
      aria-label={on ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo'shish"}
      aria-pressed={on}
    >
      <Heart
        className={`${iconClass} ${on ? 'fill-red-500 text-red-500' : 'text-[#1a73e8]'}`}
        strokeWidth={2}
      />
    </button>
  )
}
