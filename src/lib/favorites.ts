const STORAGE_KEY = 'osonuyjoy_favorite_listings'

const listeners = new Set<() => void>()

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string')
  } catch {
    return []
  }
}

function writeIds(ids: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

function emit(): void {
  listeners.forEach((fn) => fn())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) emit()
  })
}

export function subscribeFavorites(callback: () => void): () => void {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function getFavoriteIds(): string[] {
  return readIds()
}

export function clearFavoriteIds(): void {
  writeIds([])
  emit()
}

export function toggleFavoriteId(id: string): boolean {
  const ids = readIds()
  const i = ids.indexOf(id)
  if (i >= 0) {
    ids.splice(i, 1)
    writeIds(ids)
    emit()
    return false
  }
  ids.push(id)
  writeIds(ids)
  emit()
  return true
}
