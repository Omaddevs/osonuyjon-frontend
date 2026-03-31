import { apiLikeListing } from '../api/listingsApi'
import { getAuthToken } from './authToken'
import { clearFavoriteIds, getFavoriteIds } from './favorites'

/** Kirishdan keyin mahalliy sevimlilarni serverga ko‘chiradi. */
export async function syncLocalFavoritesToServer(): Promise<void> {
  if (!getAuthToken()) return
  const ids = getFavoriteIds()
  if (ids.length === 0) return
  for (const id of ids) {
    try {
      await apiLikeListing(id)
    } catch {
      /* e'lon yo'q yoki allaqachon like */
    }
  }
  clearFavoriteIds()
}
