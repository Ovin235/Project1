type ImageCache = Record<string, string>

const IMAGE_CACHE_KEY = 'ls_image_cache_v1'

const readCache = (): ImageCache => {
  try {
    const raw = localStorage.getItem(IMAGE_CACHE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const writeCache = (cache: ImageCache) => {
  try {
    localStorage.setItem(IMAGE_CACHE_KEY, JSON.stringify(cache))
  } catch {
    // ignore
  }
}

export const getCachedImageUrl = (productId: string): string | undefined => {
  const cache = readCache()
  return cache[productId]
}

export const setCachedImageUrl = (productId: string, url: string) => {
  const cache = readCache()
  cache[productId] = url
  writeCache(cache)
}

// Fetch a Creative Commons photo from Openverse API
export async function fetchOpenverseImage(query: string): Promise<string | null> {
  try {
    const params = new URLSearchParams({
      q: query,
      media_type: 'image',
      page_size: '1',
      license_type: 'all',
      source: 'openverse',
    })
    const res = await fetch(`https://api.openverse.engineering/v1/images/?${params.toString()}`)
    if (!res.ok) return null
    const data = await res.json()
    const result = data?.results?.[0]
    if (!result) return null
    // Prefer thumbnail if available, else full URL
    return result.thumbnail || result.url || null
  } catch {
    return null
  }
}

export async function resolveProductImage(productId: string, productName: string, existing?: string): Promise<string> {
  // 1) Use cached url if present
  const cached = getCachedImageUrl(productId)
  if (cached) return cached

  // 2) Try Openverse by product name
  const ov = await fetchOpenverseImage(productName)
  if (ov) {
    setCachedImageUrl(productId, ov)
    return ov
  }

  // 3) Fallback to existing url if provided
  if (existing) return existing

  // 4) Final placeholder
  const encoded = encodeURIComponent(productName)
  return `https://placehold.co/600x600?text=${encoded}`
}
