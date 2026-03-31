/** O‘zbekiston hududlari — bosh sahifa va profil uchun */
export const UZ_REGIONS = [
  'Toshkent shahri',
  'Toshkent',
  'Andijon',
  'Buxoro',
  "Farg'ona",
  'Jizzax',
  'Qashqadaryo',
  'Navoiy',
  'Namangan',
  'Samarqand',
  'Sirdaryo',
  'Surxondaryo',
  'Xorazm',
  "Qoraqalpog'iston",
] as const

export const REGION_STORAGE_KEY = 'osonuyjoy_region'

export function readStoredRegion(): string {
  try {
    const s = localStorage.getItem(REGION_STORAGE_KEY)
    if (s && (UZ_REGIONS as readonly string[]).includes(s)) return s
  } catch {
    /* */
  }
  return UZ_REGIONS[0]
}
