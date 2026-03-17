export function getTokenFromCookie(): string | undefined {
  if (typeof document === "undefined") return undefined
  
  const match = document.cookie.match(/access_token=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : undefined
}