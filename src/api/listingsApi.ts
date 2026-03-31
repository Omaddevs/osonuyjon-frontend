import { API_BASE } from '../config/api'
import type { PropertyListing } from '../data/listings'
import { getAuthToken } from '../lib/authToken'

/** `/api` kabi nisbiy bazada ham `new URL` xatosiz ishlaydi */
function apiUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  const joined = `${API_BASE.replace(/\/$/, '')}${p}`
  if (/^https?:\/\//i.test(joined)) return joined
  return new URL(joined, window.location.origin).toString()
}

export type ApiReview = {
  id: number
  userId: number
  userName: string
  rating: number
  comment: string
  createdAt: string
  helpfulCount: number
  isHelpful: boolean
  verified: boolean
  isPinned: boolean
}

export type PaginatedReviews = {
  count: number
  next: string | null
  previous: string | null
  results: ApiReview[]
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text()
  if (!res.ok) {
    let detail = text
    try {
      const j = JSON.parse(text) as { detail?: unknown }
      if (typeof j.detail === 'string') detail = j.detail
      else if (Array.isArray(j.detail)) detail = j.detail.map(String).join(', ')
    } catch {
      // Debug/HTML xatolar qaytsa ham UI buzilmasligi uchun matnni qisqartiramiz.
      detail = text
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (detail.length > 300) detail = `${detail.slice(0, 300)}…`
    }
    throw new Error(detail || `HTTP ${res.status}`)
  }
  if (!text) return {} as T
  return JSON.parse(text) as T
}


function normalizeImageUrl(url: string): string {
  if (!import.meta.env.DEV) return url
  return url.replace(/^https?:\/\/127\.0\.0\.1:\d+(\/media\/.*)$/i, '$1')
}

function normalizeListing(item: PropertyListing): PropertyListing {
  return {
    ...item,
    images: Array.isArray(item.images) ? item.images.map(normalizeImageUrl) : [],
  }
}

export async function fetchNearbyListings(params: {
  lat: number
  lng: number
  radiusKm?: number
}): Promise<PropertyListing[]> {
  const sp = new URLSearchParams()
  sp.set('lat', String(params.lat))
  sp.set('lng', String(params.lng))
  if (params.radiusKm != null) sp.set('radius_km', String(params.radiusKm))
  const res = await fetch(`${apiUrl('/listings/nearby/')}?${sp.toString()}`)
  return (await parseJson<PropertyListing[]>(res)).map(normalizeListing)
}

export async function fetchListings(params?: {
  category?: string
  vip?: boolean
  q?: string
}): Promise<PropertyListing[]> {
  const sp = new URLSearchParams()
  if (params?.category) sp.set('category', params.category)
  if (params?.vip) sp.set('vip', 'true')
  if (params?.q) sp.set('q', params.q)
  const qs = sp.toString()
  const res = await fetch(
    `${apiUrl('/listings/')}${qs ? `?${qs}` : ''}`,
  )
  return (await parseJson<PropertyListing[]>(res)).map(normalizeListing)
}

export async function fetchProperty(id: string): Promise<PropertyListing> {
  const res = await fetch(apiUrl(`/listings/${encodeURIComponent(id)}/`), {
    headers: authHeaders(),
  })
  return normalizeListing(await parseJson<PropertyListing>(res))
}

export async function fetchReviews(
  listingId: string,
  page = 1,
): Promise<PaginatedReviews> {
  const sp = new URLSearchParams()
  sp.set('page', String(page))
  const res = await fetch(
    `${apiUrl(`/listings/${encodeURIComponent(listingId)}/reviews/`)}?${sp.toString()}`,
    {
      headers: authHeaders(),
    },
  )
  return parseJson<PaginatedReviews>(res)
}

function authHeaders(): HeadersInit {
  const t = getAuthToken()
  const h: Record<string, string> = {}
  if (t) h.Authorization = `Token ${t}`
  return h
}

export async function postReview(
  listingId: string,
  body: { rating: number; comment: string },
): Promise<ApiReview> {
  const res = await fetch(
    apiUrl(`/listings/${encodeURIComponent(listingId)}/reviews/`),
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders() as Record<string, string>,
      },
      body: JSON.stringify(body),
    },
  )
  return parseJson<ApiReview>(res)
}

export async function postReviewHelpful(
  listingId: string,
  reviewId: number,
): Promise<{ helpfulCount: number; isHelpful: boolean }> {
  const res = await fetch(
    apiUrl(`/listings/${encodeURIComponent(listingId)}/reviews/${reviewId}/helpful/`),
    {
      method: 'POST',
      headers: {
        ...authHeaders() as Record<string, string>,
      },
    },
  )
  return parseJson(res)
}

export type AuthUser = {
  id: number
  username: string
  email: string
  avatar: string | null
}

export type ListingSubmissionPayload = {
  tariff: 'simple' | 'vip'
  title: string
  type_label: string
  category_id: string
  audience?: string
  district: string
  region: string
  address_line: string
  latitude?: number | null
  longitude?: number | null
  price: string
  price_label: string
  beds: number
  baths: number
  area_m2: number
  building_floors?: number | null
  floor_number?: number | null
  property_condition?: string
  amenities?: string
  extra_info?: string
  description: string
  phone1: string
  phone2?: string
  phone3?: string
  payment_proof: File
  images?: File[]
}

export async function createListingSubmission(payload: ListingSubmissionPayload): Promise<{
  id: number
  status: string
}> {
  const fd = new FormData()
  Object.entries(payload).forEach(([k, v]) => {
    if (k === 'images' || k === 'payment_proof') return
    if (v == null) return
    fd.append(k, String(v))
  })
  fd.append('payment_proof', payload.payment_proof)
  for (const img of payload.images ?? []) fd.append('images', img)
  const res = await fetch(apiUrl('/listings/submissions/'), {
    method: 'POST',
    headers: authHeaders(),
    body: fd,
  })
  return parseJson(res)
}

export async function fetchUserNotifications(): Promise<
  { id: number; title: string; body: string; at: string; read: boolean }[]
> {
  const res = await fetch(apiUrl('/user/notifications/'), { headers: authHeaders() })
  return parseJson(res)
}

export async function markNotificationRead(id?: number): Promise<void> {
  const body = id == null ? {} : { id }
  const res = await fetch(apiUrl('/user/notifications/read/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(authHeaders() as Record<string, string>) },
    body: JSON.stringify(body),
  })
  await parseJson(res)
}

export async function apiLogin(
  login: string,
  password: string,
): Promise<{ token: string; userId: number; username: string }> {
  const res = await fetch(apiUrl('/auth/login/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, password }),
  })
  return parseJson(res)
}

export async function apiRegister(body: {
  username: string
  email: string
  password: string
  password_confirm: string
}): Promise<{ token: string; userId: number; username: string }> {
  const res = await fetch(apiUrl('/auth/register/'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseJson(res)
}

export async function fetchMe(): Promise<AuthUser> {
  const res = await fetch(apiUrl('/auth/me/'), {
    cache: 'no-store',
    headers: authHeaders(),
  })
  return parseJson<AuthUser>(res)
}

export async function apiLogout(): Promise<void> {
  const res = await fetch(apiUrl('/auth/logout/'), {
    method: 'POST',
    headers: { ...authHeaders() } as Record<string, string>,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export type ProfileUpdateBody =
  | FormData
  | { username?: string; clear_avatar?: boolean }

export async function updateUserProfile(data: ProfileUpdateBody): Promise<AuthUser> {
  const isFd = data instanceof FormData
  const res = await fetch(apiUrl('/user/profile/'), {
    method: 'PUT',
    headers: isFd
      ? ({ ...authHeaders() } as Record<string, string>)
      : ({
          'Content-Type': 'application/json',
          ...authHeaders(),
        } as Record<string, string>),
    body: isFd ? data : JSON.stringify(data),
  })
  return parseJson<AuthUser>(res)
}

export async function fetchFavoriteListings(): Promise<PropertyListing[]> {
  const res = await fetch(apiUrl('/user/favorites/'), {
    headers: authHeaders(),
  })
  return (await parseJson<PropertyListing[]>(res)).map(normalizeListing)
}

export async function apiLikeListing(listingId: string): Promise<void> {
  const res = await fetch(apiUrl(`/listings/${encodeURIComponent(listingId)}/like/`), {
    method: 'POST',
    headers: { ...authHeaders() } as Record<string, string>,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}

export async function apiUnlikeListing(listingId: string): Promise<void> {
  const res = await fetch(apiUrl(`/listings/${encodeURIComponent(listingId)}/like/`), {
    method: 'DELETE',
    headers: { ...authHeaders() } as Record<string, string>,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}
