/** Builds the ?format= query string for dataset downloads, or '' when no format. */
export function buildDownloadQuery(format?: string | null): string {
  return format ? `?format=${encodeURIComponent(format)}` : '';
}
