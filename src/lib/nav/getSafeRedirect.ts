export function getSafeRedirect(value: string | null) {
  if (!value) { return "/" };
  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost") { return "/" };
    return url.pathname + url.search;
  } catch {
    return "/"
  }
}