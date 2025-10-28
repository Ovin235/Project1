import { Product } from '../types'

interface SearchFilters {
  category?: string
  tags: string[]
  priceRange: {
    min: number
    max: number
  }
}

type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'name-asc'

interface SearchResult {
  product: Product
  score: number
}

// Basic normalization (lowercase + remove diacritics)
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}+/gu, '')

const tokenize = (q: string) =>
  normalize(q)
    .split(/\s+/)
    .filter(Boolean)

// Very small fuzzy distance with early exit when >1 (edit distance 0..1)
const isFuzzyClose = (a: string, b: string): boolean => {
  if (a === b) return true
  const la = a.length
  const lb = b.length
  if (Math.abs(la - lb) > 1) return false
  let i = 0, j = 0, edits = 0
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++; j++
    } else {
      edits++
      if (edits > 1) return false
      if (la > lb) i++
      else if (lb > la) j++
      else { i++; j++ }
    }
  }
  edits += (la - i) + (lb - j)
  return edits <= 1
}

export const calculateSearchScore = (product: Product, query: string): number => {
  if (!query) return 0

  const name = normalize(product.product)
  const desc = normalize(product.description)
  const tags = product.tags.map(normalize)
  const cat = normalize(product.category)
  const phrase = normalize(query)
  const tokens = tokenize(query)

  let score = 0

  // Phrase match boosts
  if (name.includes(phrase)) score += 3
  if (desc.includes(phrase)) score += 1
  if (tags.some(t => t.includes(phrase))) score += 2
  if (cat.includes(phrase)) score += 2

  // Token-based scoring (OR semantics across tokens)
  for (const t of tokens) {
    if (!t) continue
    // Name weights
    if (name.includes(t)) score += 3
    if (name.startsWith(t)) score += 1
    // Tag weights
    if (tags.some(tag => tag.includes(t))) score += 2
  // Description lower weight
    if (desc.includes(t)) score += 1
  // Category medium weight
  if (cat.includes(t)) score += 2

    // Light fuzzy (only if no direct includes in name or tags)
    const directHit = name.includes(t) || tags.some(tag => tag.includes(t))
    if (!directHit) {
      // Compare token to name words and tags
      const nameWords = name.split(/[^a-z0-9]+/)
      const catWords = cat.split(/[^a-z0-9]+/)
      if (
        nameWords.some(w => w && isFuzzyClose(w, t)) ||
        tags.some(tag => tag.split(/[^a-z0-9]+/).some(w => w && isFuzzyClose(w, t))) ||
        catWords.some(w => w && isFuzzyClose(w, t))
      ) {
        score += 0.5
      }
    }
  }

  return score
}

export const filterProducts = (
  products: Product[],
  filters: SearchFilters,
  searchQuery: string = '',
  sortOption: SortOption = 'relevance'
): Product[] => {
  let results: SearchResult[] = products
    // Apply category filter
    .filter(product => !filters.category || product.category === filters.category)
    // Apply tag filters (all selected tags must be present)
    .filter(product => 
      filters.tags.length === 0 || 
      filters.tags.every(tag => product.tags.includes(tag))
    )
    // Apply price range filter
    .filter(product =>
      product.price >= filters.priceRange.min &&
      product.price <= filters.priceRange.max
    )
    .map(product => ({
      product,
      score: calculateSearchScore(product, searchQuery)
    }))

  // Apply sorting
  switch (sortOption) {
    case 'price-asc':
      results.sort((a, b) => a.product.price - b.product.price)
      break
    case 'price-desc':
      results.sort((a, b) => b.product.price - a.product.price)
      break
    case 'name-asc':
      results.sort((a, b) => a.product.product.localeCompare(b.product.product))
      break
    case 'relevance':
    default:
      if (searchQuery) {
        results.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score
          // tiebreaker: cheaper first, then name
          if (a.product.price !== b.product.price) return a.product.price - b.product.price
          return a.product.product.localeCompare(b.product.product)
        })
      }
      break
  }

  return results.map(r => r.product)
}

export const paginateResults = (
  products: Product[],
  page: number,
  perPage: number = 24
): Product[] => {
  const start = (page - 1) * perPage
  return products.slice(start, start + perPage)
}