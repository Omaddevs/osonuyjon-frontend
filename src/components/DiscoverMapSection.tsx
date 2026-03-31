import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Moon,
  Navigation,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react'
import { fetchNearbyListings } from '../api/listingsApi'
import type { PropertyListing } from '../data/listings'

const LISTING_IMG_FALLBACK =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&q=80&auto=format&fit=crop'

type DealChipId = 'sotuv' | 'ijara' | 'kunlik' | 'xaridorlar'

const DEAL_CHIPS: { id: DealChipId; label: string }[] = [
  { id: 'sotuv', label: 'Sotuv' },
  { id: 'ijara', label: 'Ijara' },
  { id: 'kunlik', label: 'Kunlik' },
  { id: 'xaridorlar', label: 'Xaridorlar' },
]

const TASHKENT_CENTER: [number, number] = [41.311081, 69.279737]

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function matchesDealChip(p: PropertyListing, chip: DealChipId): boolean {
  const t = `${p.priceLabel} ${p.price}`.toLowerCase()
  switch (chip) {
    case 'ijara':
      return t.includes('oyiga') || t.includes('ijara')
    case 'kunlik':
      return t.includes('kunlik') || /\bkun\s/.test(t)
    case 'xaridorlar':
      return true
    case 'sotuv':
    default:
      return !t.includes('oyiga') || t.includes('sotuv')
  }
}

function markerPriceLabel(price: string): string {
  const clean = price.trim()
  if (!clean) return 'Narx'
  return clean
}

type Props = {
  onBack: () => void
}

export default function DiscoverMapSection({ onBack }: Props) {
  const mapElRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const baseLayerRef = useRef<L.TileLayer | null>(null)
  const markersLayerRef = useRef<L.LayerGroup | null>(null)

  const [dealChip, setDealChip] = useState<DealChipId>('sotuv')
  const [query, setQuery] = useState('')
  const [night, setNight] = useState(false)
  const [geoState, setGeoState] = useState<'pending' | 'ok' | 'denied' | 'unsupported'>('pending')
  const [userPos, setUserPos] = useState<[number, number] | null>(null)
  const [rawListings, setRawListings] = useState<PropertyListing[]>([])
  const [listLoading, setListLoading] = useState(false)
  const [listErr, setListErr] = useState<string | null>(null)
  const [mapLoadErr, setMapLoadErr] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rawListings.filter((p) => {
      if (!matchesDealChip(p, dealChip)) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.addressLine.toLowerCase().includes(q)
      )
    })
  }, [rawListings, dealChip, query])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoState('unsupported')
      setUserPos(TASHKENT_CENTER)
      return
    }
    setGeoState('pending')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude])
        setGeoState('ok')
      },
      () => {
        setGeoState('denied')
        setUserPos(TASHKENT_CENTER)
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60_000 },
    )
  }, [])

  useEffect(() => {
    requestLocation()
  }, [requestLocation])

  const fetchCenter = useMemo<[number, number]>(() => userPos ?? TASHKENT_CENTER, [userPos])

  useEffect(() => {
    let cancelled = false
    setListLoading(true)
    setListErr(null)
    fetchNearbyListings({ lat: fetchCenter[0], lng: fetchCenter[1], radiusKm: 25 })
      .then((list) => {
        if (!cancelled) setRawListings(list)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setRawListings([])
          setListErr(e instanceof Error ? e.message : "Ro'yxat yuklanmadi")
        }
      })
      .finally(() => {
        if (!cancelled) setListLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [fetchCenter])

  useEffect(() => {
    const el = mapElRef.current
    if (!el) return
    setMapLoadErr(null)
    try {
      const map = L.map(el, {
        zoomControl: true,
        attributionControl: true,
      }).setView(TASHKENT_CENTER, 13)
      mapRef.current = map
      markersLayerRef.current = L.layerGroup().addTo(map)
      const ro = new ResizeObserver(() => {
        map.invalidateSize()
      })
      ro.observe(el)
      setMapReady(true)
      return () => {
        ro.disconnect()
        map.remove()
        mapRef.current = null
        baseLayerRef.current = null
        markersLayerRef.current = null
        setMapReady(false)
      }
    } catch (e: unknown) {
      setMapLoadErr(e instanceof Error ? e.message : 'Xarita yaratilmadi')
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return
    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current)
      baseLayerRef.current = null
    }
    const layer = night
      ? L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          subdomains: 'abcd',
          maxZoom: 20,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        })
      : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
    layer.addTo(map)
    baseLayerRef.current = layer
  }, [night, mapReady])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady || !userPos) return
    map.setView(userPos, 14, { animate: true })
  }, [userPos, mapReady])

  useEffect(() => {
    const map = mapRef.current
    const group = markersLayerRef.current
    if (!map || !group || !mapReady) return
    group.clearLayers()
    if (geoState === 'ok' && userPos) {
      L.circleMarker(userPos, {
        radius: 9,
        color: '#15803d',
        weight: 2,
        fillColor: '#22c55e',
        fillOpacity: 0.95,
      })
        .addTo(group)
        .bindPopup('Joriy joylashuvingiz')
    }
    for (const p of filtered) {
      const lat = p.latitude
      const lng = p.longitude
      if (lat == null || lng == null) continue
      const dist = p.distanceKm != null ? `${p.distanceKm.toFixed(1)} km` : ''
      const html = `<div style="padding:4px 0;max-width:220px"><strong>${escapeHtml(p.title)}</strong><br/>${dist ? `${escapeHtml(dist)} · ` : ''}<a href="/mulk/${encodeURIComponent(p.id)}">E&apos;lonni ochish</a></div>`
      const marker = L.divIcon({
        className: '',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-2px);">
            <div style="display:inline-flex;align-items:center;gap:6px;background:#ffffff;border:1px solid #dbeafe;border-radius:999px;padding:5px 10px;box-shadow:0 6px 16px rgba(15,23,42,0.15);font-weight:800;font-size:12px;line-height:1;color:#1a73e8;white-space:nowrap;">
              <span style="font-size:12px;">📍</span>
              <span>${escapeHtml(markerPriceLabel(p.price))}</span>
            </div>
            <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:9px solid #1a73e8;margin-top:1px;"></div>
          </div>
        `,
        iconSize: [88, 38],
        iconAnchor: [44, 38],
        popupAnchor: [0, -34],
      })
      L.marker([lat, lng], { icon: marker }).addTo(group).bindPopup(html)
    }
  }, [filtered, userPos, geoState, mapReady])

  const onNearMe = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude])
        setGeoState('ok')
      },
      () => {
        /* ruxsat berilmadi */
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }

  return (
    <div className="flex w-full flex-col lg:max-w-none">
      <div className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 px-3 py-2 backdrop-blur-md lg:relative lg:rounded-t-2xl">
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-800 transition active:scale-95"
            aria-label="Orqaga"
          >
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </button>
          <label className="flex min-h-[44px] min-w-0 flex-1 cursor-text items-center gap-2 rounded-full bg-[#f5f6fa] px-3">
            <Search className="size-[18px] shrink-0 text-[#1a73e8]" strokeWidth={2} />
            <input
              type="search"
              placeholder="Qidirish"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
              autoComplete="off"
            />
          </label>
          <button
            type="button"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f6fa] text-gray-700"
            aria-label="Filtrlar"
          >
            <SlidersHorizontal className="size-[20px]" strokeWidth={2} />
          </button>
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1 pl-1">
          {DEAL_CHIPS.map(({ id, label }) => {
            const on = dealChip === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDealChip(id)}
                className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                  on ? 'bg-gray-200 text-gray-900' : 'bg-[#f5f6fa] text-gray-600 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {geoState === 'denied' ? (
        <p className="mx-auto max-w-3xl px-4 py-2 text-[12px] text-amber-800">
          Joylashuv ruxsati berilmadi — xarita Toshkent markaziga qarab turibdi. Yaqinidagi e&apos;lonlar
          shu nuqtadan hisoblanadi.
        </p>
      ) : null}
      {geoState === 'unsupported' ? (
        <p className="mx-auto max-w-3xl px-4 py-2 text-[12px] text-gray-600">
          Brauzer geolokatsiyani qo‘llab-quvvatlamaydi.
        </p>
      ) : null}

      <div className="relative w-full flex-1">
        {mapLoadErr ? (
          <div className="flex min-h-[280px] items-center justify-center px-4 text-center text-[14px] text-red-700">
            {mapLoadErr}
          </div>
        ) : (
          <div
            ref={mapElRef}
            className="relative z-0 h-[55vh] min-h-[400px] w-full bg-[#e5e7eb] lg:h-[520px] [&_.leaflet-container]:z-0 [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full [&_.leaflet-container]:font-sans"
            aria-label="Xarita — OpenStreetMap"
          />
        )}
        {!mapReady && !mapLoadErr ? (
          <div className="pointer-events-none absolute inset-0 z-[400] flex items-center justify-center bg-white/40">
            <Loader2 className="size-10 animate-spin text-[#1a73e8]" strokeWidth={2} />
          </div>
        ) : null}

        <div className="pointer-events-none absolute bottom-6 right-4 z-[500] flex flex-col items-end gap-2 lg:bottom-8">
          <button
            type="button"
            onClick={() => setNight((n) => !n)}
            className="pointer-events-auto flex size-12 items-center justify-center rounded-full bg-white text-gray-800 shadow-lg ring-1 ring-black/5 transition hover:bg-gray-50"
            aria-label={night ? 'Kunduzgi rejim' : 'Tungi rejim'}
          >
            {night ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <button
            type="button"
            onClick={onNearMe}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white py-2.5 pl-3 pr-4 text-[13px] font-bold text-gray-900 shadow-lg ring-1 ring-black/5 transition hover:bg-gray-50"
          >
            <Navigation className="size-4 text-[#1a73e8]" strokeWidth={2.5} />
            Yaqinimda
          </button>
        </div>
      </div>

      <div className="border-t border-gray-100 bg-white px-4 py-3 lg:rounded-b-2xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[13px] text-gray-600">
            <MapPin className="size-4 shrink-0 text-[#1a73e8]" strokeWidth={2} />
            {listLoading ? (
              'E&apos;lonlar yuklanmoqda…'
            ) : (
              <>
                <span className="font-semibold text-gray-900">{filtered.length}</span> ta yaqin
              </>
            )}
          </p>
          {listErr ? <span className="text-[12px] text-red-600">{listErr}</span> : null}
        </div>
        <ul className="no-scrollbar mx-auto mt-2 flex max-w-3xl gap-2 overflow-x-auto pb-1">
          {filtered.slice(0, 12).map((p) => (
            <li key={p.id} className="w-[min(200px,72vw)] shrink-0">
              <Link
                to={`/mulk/${p.id}`}
                className="flex gap-2 rounded-xl border border-gray-100 bg-[#f8fafc] p-2 text-inherit no-underline transition hover:border-[#cfe4fc]"
              >
                <img
                  src={p.images[0] ?? LISTING_IMG_FALLBACK}
                  alt=""
                  className="size-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[12px] font-bold leading-tight text-gray-900">
                    {p.title}
                  </p>
                  {p.distanceKm != null ? (
                    <p className="mt-0.5 text-[11px] text-[#1a73e8]">{p.distanceKm.toFixed(1)} km</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
