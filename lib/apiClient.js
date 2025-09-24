export function apiBase() {
  // In the browser we prefer same-origin (so cookies are handled by the browser)
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_BASE || ''
  }

  // For Node (scripts/tests) default to the Express server for dev. Override with NEXT_PUBLIC_API_BASE.
  return process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'
}

export function apiUrl(path) {
  const base = apiBase()
  // ensure leading slash
  if (path.startsWith('/')) return `${base}${path}`
  return `${base}/${path}`
}
