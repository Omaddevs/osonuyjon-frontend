/**
 * Django API bazaviy yo‘l.
 * - `npm run dev`: standart `/api` — Vite proxy orqali 127.0.0.1:8000 ga boradi (CORS kerak emas).
 * - `.env`: `VITE_API_BASE_URL=https://...` bilan boshqa serverni belgilash mumkin.
 */
const envBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
  /\/$/,
  '',
)

export const API_BASE =
  envBase ||
  (import.meta.env.DEV ? '/api' : 'http://127.0.0.1:8000/api')
