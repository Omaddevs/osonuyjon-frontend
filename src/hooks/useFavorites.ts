import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  apiLikeListing,
  apiUnlikeListing,
  fetchFavoriteListings,
} from '../api/listingsApi'
import { useAuth } from '../context/AuthContext'
import { getAuthToken } from '../lib/authToken'

export function useFavorites() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [ids, setIds] = useState<string[]>(() => (getAuthToken() ? [] : []))

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (getAuthToken()) {
        try {
          const list = await fetchFavoriteListings()
          if (!cancelled) setIds(list.map((p) => String(p.id)))
        } catch {
          if (!cancelled) setIds([])
        }
      } else {
        setIds([])
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  const isFavorite = useCallback(
    (listingId: string) => ids.includes(listingId),
    [ids],
  )

  const toggleFavorite = useCallback(
    async (listingId: string) => {
      if (!getAuthToken()) {
        navigate('/kirish', {
          state: {
            requireAuthForLike: true,
            message:
              "E'lonni sevimlilarga qo'shish uchun avval ro'yxatdan o'ting yoki tizimga kiring.",
          },
        })
        return
      }
      try {
        if (ids.includes(listingId)) {
          await apiUnlikeListing(listingId)
          setIds((prev) => prev.filter((x) => x !== listingId))
        } else {
          await apiLikeListing(listingId)
          setIds((prev) => [...prev, listingId])
        }
      } catch {
        /* tarmoq */
      }
    },
    [ids, navigate],
  )

  return { favoriteIds: ids, isFavorite, toggleFavorite }
}

export function useFavoriteState(listingId: string | undefined) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const on = listingId ? isFavorite(listingId) : false
  const toggle = useCallback(() => {
    if (listingId) void toggleFavorite(listingId)
  }, [listingId, toggleFavorite])
  return { isFavorite: on, toggleFavorite: toggle }
}
