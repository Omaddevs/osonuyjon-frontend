const KEY = 'osonuyjoy_auth_token'

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token: string): void {
  localStorage.setItem(KEY, token)
}

export function clearAuthToken(): void {
  localStorage.removeItem(KEY)
}
