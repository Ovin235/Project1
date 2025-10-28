import { Product, WhitelistUser } from '../types'

const cache = new Map<string, any>()

const fetchJson = async <T>(url: string): Promise<T> => {
  if (cache.has(url)) {
    return cache.get(url)
  }

  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    cache.set(url, data)
    return data
  } catch (error) {
    console.error(`Error fetching ${url}:`, error)
    // Return empty lists as fallback
    if (url.includes('products.json')) return { version: 1, items: [] } as T
    return { items: [] } as T
  }
}

export const getProducts = async (): Promise<{ version: number; items: Product[] }> => {
  return fetchJson('/data/products.json')
}

export const getCategories = async (): Promise<{ items: string[] }> => {
  return fetchJson('/data/categories.json')
}

export const getTags = async (): Promise<{ items: string[] }> => {
  return fetchJson('/data/tags.json')
}

export const getUsers = async (): Promise<{ items: WhitelistUser[] }> => {
  return fetchJson('/data/users.json')
}

// Export the cache for testing purposes
export const _cache = cache