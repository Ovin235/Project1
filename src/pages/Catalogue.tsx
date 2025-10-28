import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Filters } from '@/components/Filters'
import { ProductGrid } from '@/components/ProductGrid'
import { useCartStore } from '@/store/cartSlice'
import { getProducts, getCategories, getTags } from '@/lib/api'
import { filterProducts, paginateResults } from '@/lib/search'
import { Product } from '@/types'

type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'name-asc'

export const Catalogue: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const addToCart = useCartStore(state => state.addToCart)
  
  // Extract URL parameters
  const currentPage = Number(searchParams.get('page')) || 1
  const searchQuery = searchParams.get('search') || ''
  const selectedCategory = searchParams.get('category') || ''
  const selectedTags = searchParams.get('tags')?.split(',').filter(Boolean) || []
  const sortBy = (searchParams.get('sort') as SortOption) || 'relevance'

  // Local state for price filter
  const [priceRange, setPriceRange] = React.useState({ min: 0, max: 100 })

  // Fetch data
  const { data: productsData, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories
  })

  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: getTags
  })

  // Calculate maximum price for slider
  React.useEffect(() => {
    if (productsData?.items) {
      const maxPrice = Math.max(...productsData.items.map(p => p.price))
      setPriceRange(prev => ({ ...prev, max: maxPrice }))
    }
  }, [productsData])

  // Filter and paginate products
  const filteredProducts = React.useMemo(() => {
    if (!productsData?.items) return []

    return filterProducts(
      productsData.items,
      {
        category: selectedCategory,
        tags: selectedTags,
        priceRange
      },
      searchQuery,
      sortBy
    )
  }, [productsData, selectedCategory, selectedTags, priceRange, searchQuery, sortBy])

  const paginatedProducts = React.useMemo(() => {
    return paginateResults(filteredProducts, currentPage)
  }, [filteredProducts, currentPage])

  const totalPages = Math.ceil(filteredProducts.length / 24)

  // Update URL params
  const updateSearchParams = (updates: Record<string, string | null>) => {
    const newParams = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        newParams.delete(key)
      } else {
        newParams.set(key, value)
      }
    })
    setSearchParams(newParams)
  }

  const handlePageChange = (page: number) => {
    updateSearchParams({ page: page.toString() })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSortChange = (sort: SortOption) => {
    updateSearchParams({ sort })
  }

  const handleCategoryChange = (category: string) => {
    updateSearchParams({ 
      category: category || null,
      page: '1'
    })
  }

  const handleTagsChange = (tags: string[]) => {
    updateSearchParams({ 
      tags: tags.length > 0 ? tags.join(',') : null,
      page: '1'
    })
  }

  const handlePriceChange = (range: { min: number; max: number }) => {
    setPriceRange(range)
  }

  const handleAddToCart = (product: Product, quantity: number) => {
    addToCart(product, quantity)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="lg:grid lg:grid-cols-4 lg:gap-8">
            {/* Filters Sidebar */}
            <div className="hidden lg:block">
              <Filters
                categories={categoriesData?.items || []}
                tags={tagsData?.items || []}
                selectedCategory={selectedCategory}
                selectedTags={selectedTags}
                priceRange={priceRange}
                maxPrice={Math.max(...(productsData?.items || []).map(p => p.price))}
                onCategoryChange={handleCategoryChange}
                onTagsChange={handleTagsChange}
                onPriceChange={handlePriceChange}
              />
            </div>

            {/* Product Grid */}
            <div className="lg:col-span-3">
              <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">
                  {selectedCategory || 'All Products'}
                  {searchQuery && (
                    <span className="text-gray-500 text-lg ml-2">
                      Search: {searchQuery}
                    </span>
                  )}
                </h1>

                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value as SortOption)}
                  className="input-primary"
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>

              <ProductGrid
                products={paginatedProducts}
                onAddToCart={handleAddToCart}
                loading={isLoadingProducts}
              />

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                  <nav className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-2 rounded-lg ${
                        currentPage === 1
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Previous
                    </button>

                    {Array.from({ length: totalPages }).map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => handlePageChange(index + 1)}
                        className={`px-3 py-2 rounded-lg ${
                          currentPage === index + 1
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-2 rounded-lg ${
                        currentPage === totalPages
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Next
                    </button>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}