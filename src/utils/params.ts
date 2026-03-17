export function asString(v: string | string[] | undefined) {
  if (!v) return ""
  return Array.isArray(v) ? v[0] ?? "" : v
}

export function asNumber(v: string | string[] | undefined, fallback: number) {
  const s = asString(v)
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? n : fallback
}