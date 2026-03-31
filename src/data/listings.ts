export type CategorySlug =
  | 'uylar'
  | 'ijara'
  | 'hovli'
  | 'kvartira'
  | 'dacha'
  | 'mehmonxona'
  | 'quruq-yer'

export type PropertyListing = {
  id: string
  title: string
  type: string
  categoryId: CategorySlug
  vip: boolean
  rating: string
  reviewCount: number
  /** Backend: ko'rishlar soni (GET /listings/:id) */
  viewsCount?: number
  /** Login bo'lsa va detailda: allaqachon bergan baho */
  myReview?: { id: number; rating: number } | null
  district: string
  region: string
  addressLine: string
  price: string
  priceLabel: string
  images: string[]
  moreGalleryCount: number
  beds: number
  baths: number
  areaM2: number
  description: string
  agent: {
    name: string
    avatar: string
    phone: string
  }
  /** Admin tomonidan xarita uchun; yo‘q bo‘lsa pin chiqmaydi */
  latitude?: number | null
  longitude?: number | null
  /** Faqat GET /listings/nearby/ javobida */
  distanceKm?: number | null
}

const imgA1 =
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=85&auto=format&fit=crop'
const imgA2 =
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=85&auto=format&fit=crop'
const imgA3 =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=85&auto=format&fit=crop'
const imgA4 =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=85&auto=format&fit=crop'
const imgA5 =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85&auto=format&fit=crop'

const imgB1 =
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=85&auto=format&fit=crop'
const imgB2 =
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&q=85&auto=format&fit=crop'
const imgB3 =
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=85&auto=format&fit=crop'
const imgB4 =
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=85&auto=format&fit=crop'

const imgC =
  'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=1200&q=85&auto=format&fit=crop'
const imgD =
  'https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?w=1200&q=85&auto=format&fit=crop'
const imgE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=85&auto=format&fit=crop'
const imgF =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=85&auto=format&fit=crop'

const AGENT = {
  name: 'Javohir Karimov',
  avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80&auto=format&fit=crop',
  phone: '+998 90 123 45 67',
}

const TYPE_BY_CAT: Record<CategorySlug, string> = {
  uylar: 'Uy',
  ijara: 'Ijara',
  hovli: 'Hovli',
  kvartira: 'Kvartira',
  dacha: 'Dacha',
  mehmonxona: 'Mehmonxona',
  'quruq-yer': 'Quruq yer',
}

function gen(
  id: string,
  title: string,
  categoryId: CategorySlug,
  vip: boolean,
  district: string,
  price: string,
  rating: string,
  reviewCount: number,
  beds: number,
  baths: number,
  areaM2: number,
  images: string[],
): PropertyListing {
  return {
    id,
    title,
    type: TYPE_BY_CAT[categoryId],
    categoryId,
    vip,
    rating,
    reviewCount,
    district,
    region: 'Toshkent shahri',
    addressLine: `${district} tumani`,
    price,
    priceLabel: '/ oyiga',
    images,
    moreGalleryCount: 8,
    beds,
    baths,
    areaM2,
    description:
      'Qulay joylashuv, yaxshi infratuzilma. Batafsil ma’lumot uchun bog‘laning — ko‘rish va hujjatlar bo‘yicha yordam beramiz.',
    agent: AGENT,
  }
}

/** Barcha e’lonlar (batafsil sahifa va ro‘yxatlar uchun) */
export const ALL_LISTINGS: PropertyListing[] = [
  gen('1', 'Woodland Apartments', 'kvartira', true, 'Chilonzor', '$1 500', '4.5', 365, 3, 1, 92, [
    imgA1,
    imgA2,
    imgA3,
    imgA4,
    imgA5,
  ]),
  gen('2', 'Skyline Residence', 'kvartira', true, 'Yunusobod', '$2 200', '4.8', 128, 4, 2, 128, [
    imgB1,
    imgB2,
    imgB3,
    imgB4,
  ]),
  gen('3', 'Oltin Vodiy hovli', 'hovli', true, 'Sergeli', '$3 800', '4.9', 89, 5, 3, 220, [imgB1, imgC, imgD]),
  gen('4', 'Yangi Uy ko‘chmas mulk', 'uylar', true, 'Olmazor', '$950', '4.2', 41, 4, 2, 140, [imgA2, imgA3]),
  gen('5', 'Dacha «Bog‘»', 'dacha', true, 'Bektemir', '$1 100', '4.6', 56, 3, 1, 95, [imgA4, imgF]),
  gen('6', 'City Hotel xonasi', 'mehmonxona', true, 'Mirobod', '$85', '4.4', 210, 1, 1, 32, [imgE, imgA1]),
  gen('7', 'Sergeli yer uchastkasi', 'quruq-yer', true, 'Sergeli', '$45 000', '4.7', 12, 0, 0, 600, [imgF, imgD]),
  gen('8', 'Mirobod kvartira', 'kvartira', true, 'Mirobod', '$1 800', '4.3', 77, 2, 1, 68, [imgB2, imgB3]),
  gen('9', 'Yunusobod uy', 'uylar', false, 'Yunusobod', '$1 350', '4.1', 33, 3, 2, 110, [imgA1, imgB4]),
  gen('10', 'Chilonzor hovli', 'hovli', false, 'Chilonzor', '$2 900', '4.5', 44, 4, 2, 180, [imgC, imgA2]),
  gen('11', 'Navoiy ko‘chasi kv.', 'kvartira', false, 'Shayxontohur', '$1 650', '4.0', 91, 2, 1, 58, [imgD, imgA3]),
  gen('12', 'Zangiota dachasi', 'dacha', false, 'Zangiota', '$920', '4.8', 19, 2, 1, 72, [imgF, imgB1]),
  gen('13', 'Markaziy mehmonxona', 'mehmonxona', false, 'Yakkasaroy', '$120', '4.6', 402, 1, 1, 28, [imgE, imgA4]),
  gen('14', 'Yer 8 sotix', 'quruq-yer', false, 'Yangihayot', '$28 000', '4.5', 8, 0, 0, 320, [imgF, imgD]),
  gen('15', 'Qorasuv bo‘yi uy', 'uylar', false, 'Yashnobod', '$1 420', '4.2', 27, 3, 1, 125, [imgB3, imgA5]),
  gen('16', 'Hovli + garaj', 'hovli', false, 'Yunusobod', '$3 200', '4.9', 61, 6, 3, 260, [imgB1, imgC]),
  gen('17', 'Studiya kvartira', 'kvartira', false, 'Chilonzor', '$680', '3.9', 152, 1, 1, 36, [imgA2, imgB2]),
  gen('18', 'Qishloq dachasi', 'dacha', false, 'Bektemir', '$750', '4.4', 22, 2, 1, 55, [imgA3, imgF]),
  gen('19', 'Biznes mehmonxona', 'mehmonxona', false, 'Mirobod', '$95', '4.3', 88, 1, 1, 24, [imgE, imgB4]),
  gen('20', 'Investitsiya uchun yer', 'quruq-yer', false, 'Sergeli', '$52 000', '4.6', 5, 0, 0, 800, [imgD, imgF]),
  gen('21', 'Ikki qavatli uy', 'uylar', false, 'Olmazor', '$1 900', '4.5', 39, 5, 2, 195, [imgA4, imgB1]),
  gen('22', 'Yozgi hovli', 'hovli', false, 'Bektemir', '$2 400', '4.7', 48, 4, 2, 200, [imgC, imgA1]),
  gen('23', 'Shayxontohur 2-xonali', 'kvartira', false, 'Shayxontohur', '$1 120', '4.2', 64, 2, 1, 54, [imgB2, imgA1]),
  gen('24', 'Yangi bosqich kvartira', 'kvartira', false, 'Yunusobod', '$1 950', '4.5', 52, 3, 2, 78, [imgA2, imgB3]),
  gen('25', 'Olmazor yangi uy', 'uylar', false, 'Olmazor', '$1 280', '4.3', 31, 3, 1, 118, [imgB4, imgD]),
  gen('26', 'Sergeli hovli 2', 'hovli', false, 'Sergeli', '$2 650', '4.6', 29, 4, 2, 175, [imgC, imgB1]),
  gen('27', 'Bog‘ dachasi', 'dacha', false, 'Zangiota', '$880', '4.5', 17, 2, 1, 68, [imgF, imgA4]),
  gen('28', 'Toshkent mehmonxonasi', 'mehmonxona', false, 'Chilonzor', '$72', '4.1', 156, 1, 1, 26, [imgE, imgA3]),
  gen('29', 'Sotiladigan yer', 'quruq-yer', false, 'Yangihayot', '$38 000', '4.4', 9, 0, 0, 400, [imgF, imgD]),
  gen('30', 'Yashnobod kvartira', 'kvartira', false, 'Yashnobod', '$1 400', '4.0', 73, 2, 1, 62, [imgA5, imgB2]),
]

/** Bosh sahifadagi VIP gorizontal ro‘yxat */
export const VIP_HOME_LISTINGS = ALL_LISTINGS.filter((p) => p.vip).slice(0, 6)

/** Bosh sahifadagi «Hovli» bo‘limi — 4 ta e’lon */
export const HOVLI_HOME_LISTINGS = ALL_LISTINGS.filter((p) => p.categoryId === 'hovli').slice(0, 4)

const LIST_SLUGS = [
  'vip',
  'uylar',
  'ijara',
  'hovli',
  'kvartira',
  'dacha',
  'mehmonxona',
  'quruq-yer',
] as const
export type ListSlug = (typeof LIST_SLUGS)[number]

export function isValidListSlug(s: string): s is ListSlug {
  return (LIST_SLUGS as readonly string[]).includes(s)
}

export const LIST_PAGE_TITLES: Record<ListSlug, string> = {
  vip: "VIP e'lonlar",
  uylar: 'Uylar',
  ijara: "Ijara e'lonlari",
  hovli: "Hovli e'lonlari",
  kvartira: 'Kvartiralar',
  dacha: 'Dachalar',
  mehmonxona: 'Mehmonxonalar',
  'quruq-yer': 'Quruq yerlar',
}

export function getListingsForSlug(slug: ListSlug): PropertyListing[] {
  if (slug === 'vip') return ALL_LISTINGS.filter((p) => p.vip)
  return ALL_LISTINGS.filter((p) => p.categoryId === slug)
}

export function getPropertyById(id: string): PropertyListing | undefined {
  return ALL_LISTINGS.find((p) => p.id === id)
}

/** @deprecated VIP ro‘yxat uchun VIP_HOME_LISTINGS ishlating */
export const PROPERTIES = VIP_HOME_LISTINGS
