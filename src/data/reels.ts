/** Backend API bilan almashtirish uchun tip */
export type ReelCategory = 'uy' | 'kvartira' | 'ijara'

export type Reel = {
  id: string
  video_url: string
  title: string
  location: string
  category: ReelCategory
  views: number
}

export function extractYoutubeVideoId(url: string): string | null {
  const u = url.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(u)) return u
  const m = u.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  )
  return m?.[1] ?? null
}

export function youtubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
}

export function youtubeEmbedSrc(videoId: string): string {
  const p = new URLSearchParams({
    autoplay: '1',
    controls: '0',
    modestbranding: '1',
    rel: '0',
    playsinline: '1',
    mute: '0',
    showinfo: '0',
  })
  return `https://www.youtube.com/embed/${videoId}?${p.toString()}`
}

/** Demo ma’lumot — keyin `GET /api/reels` bilan almashtiring */
const MOCK_REELS: Reel[] = [
  {
    id: 'r1',
    video_url: 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
    title: 'Zamonaviy uy — to‘liq ekskursiya va panoramali ko‘rinish',
    location: 'Toshkent',
    category: 'uy',
    views: 18420,
  },
  {
    id: 'r2',
    video_url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    title: 'Kvartira ijarasi: 2 xonali, markaz yaqinida',
    location: 'Samarqand',
    category: 'kvartira',
    views: 9320,
  },
  {
    id: 'r3',
    video_url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    title: 'Hovli uyi: hovuz va bog‘ bilan premium turar-joy',
    location: 'Andijon',
    category: 'uy',
    views: 45600,
  },
  {
    id: 'r4',
    video_url: 'https://www.youtube.com/watch?v=L_LUpnjgPso',
    title: 'Ijara: yangi remont, mebel bilan',
    location: 'Toshkent',
    category: 'ijara',
    views: 12300,
  },
  {
    id: 'r5',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'Yuqori qavatli kvartira — shaharning eng yaxshi manzili',
    location: 'Buxoro',
    category: 'kvartira',
    views: 22100,
  },
  {
    id: 'r6',
    video_url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    title: 'Oilaviy uy: maktab va bog‘cha yonida',
    location: 'Farg‘ona',
    category: 'uy',
    views: 6780,
  },
  {
    id: 'r7',
    video_url: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
    title: 'Studiya kvartira — minimal va zamonaviy',
    location: 'Toshkent',
    category: 'kvartira',
    views: 15600,
  },
  {
    id: 'r8',
    video_url: 'https://www.youtube.com/watch?v=YQHsXMglC9A',
    title: 'Uzoq muddatli ijara: xavfsiz mahalla',
    location: 'Namangan',
    category: 'ijara',
    views: 8900,
  },
]

import { API_BASE } from '../config/api'

/** `GET /api/reels` — xato bo'lsa demo ma'lumot */
export async function fetchReels(): Promise<Reel[]> {
  try {
    const res = await fetch(`${API_BASE}/reels/`)
    if (!res.ok) throw new Error(String(res.status))
    const data = (await res.json()) as Reel[]
    if (Array.isArray(data) && data.length > 0) return data
  } catch {
    /* fallback */
  }
  await new Promise((r) => setTimeout(r, 200))
  return [...MOCK_REELS]
}

export function formatReelViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

export const REEL_CATEGORY_LABELS: Record<ReelCategory | 'all', string> = {
  all: 'Barchasi',
  uy: 'Uy',
  kvartira: 'Kvartira',
  ijara: 'Ijara',
}
