import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ProductCard } from '@/components/ProductCard'
import { RemoteImage } from '@/components/RemoteImage'
import { Product } from '@/types'
import { getProducts } from '@/lib/api'
import { useCartStore } from '@/store/cartSlice'

export const Landing: React.FC = () => {
  const addToCart = useCartStore(state => state.addToCart)
  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })

  const featuredProducts = React.useMemo(() => {
    if (!productsData?.items) return []
    return productsData.items
      .filter(product => product.tags.includes('promo'))
      .slice(0, 4)
  }, [productsData])

  const handleAddToCart = (product: Product, quantity: number) => {
    addToCart(product, quantity)
  }

  const categories = [
    {
      name: 'Groceries',
      image: 'groceries',
      description: 'Fresh food and pantry essentials'
    },
    {
      name: 'Beverages',
      image: 'beverages',
      description: 'Drinks for every occasion'
    },
    {
      name: 'Household',
      image: 'household',
      description: 'Keep your home clean and organized'
    },
    {
      name: 'Personal Care',
      image: 'personal care',
      description: 'Health and beauty products'
    }
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative bg-primary-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
              <div className="relative z-10 max-w-2xl">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
                Your One-Stop Convenience Store
              </h1>
                <p className="text-xl md:text-2xl mb-12 text-primary-100 leading-relaxed">
                Shop essentials from groceries to household items. Fast delivery to your door.
              </p>
                <div className="space-x-4">
                  <Link
                    to="/catalogue"
                    className="inline-flex items-center px-8 py-4 border-2 border-white text-lg font-medium rounded-full text-white bg-transparent hover:bg-white hover:text-primary-900 transition-colors duration-300"
                  >
                    Shop Now
                    <svg
                      className="ml-2 w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </Link>
                  <Link
                    to="/create-account"
                    className="inline-flex items-center px-8 py-4 text-lg font-medium rounded-full text-primary-900 bg-white hover:bg-primary-50 transition-colors duration-300"
                  >
                    Create Account
                  </Link>
                </div>
            </div>
          </div>
          <div
            className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: 'linear-gradient(45deg, rgba(0,0,0,0.7), rgba(0,0,0,0.3)), url(https://source.unsplash.com/1600x900/?grocery,store,market)',
                backgroundPosition: 'center',
                backgroundSize: 'cover'
              }}
          />
        </section>

        {/* Featured Categories */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  Shop by Category
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Find what you need from our carefully curated selection of everyday essentials
                </p>
              </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  to={`/catalogue?category=${encodeURIComponent(category.name)}`}
                    className="group relative transform transition-transform hover:-translate-y-1 duration-300"
                >
                  <div className="relative rounded-2xl overflow-hidden">
                    <RemoteImage
                      productId={`category:${category.name.toLowerCase()}`}
                      productName={category.name}
                      src={undefined}
                      width={800}
                      height={800}
                    />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-75 group-hover:opacity-90 transition-opacity duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="text-2xl font-bold text-white mb-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        {category.name}
                      </h3>
                        <p className="text-sm text-gray-200 transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        {category.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Hot Deals */}
        {featuredProducts.length > 0 && (
            <section className="py-24 bg-gradient-to-b from-white to-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 text-center md:text-left">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                      Hot Deals
                    </h2>
                    <p className="text-gray-600 max-w-xl">
                      Don't miss out on our special offers and promotions
                    </p>
                  </div>
                <Link
                  to="/catalogue?tag=promo"
                    className="inline-flex items-center px-6 py-3 mt-4 md:mt-0 text-primary-600 hover:text-primary-700 font-medium transition-colors duration-300"
                >
                  View all deals
                  <svg
                      className="inline-block ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <div
                        key={index}
                          className="bg-gray-100 rounded-2xl animate-pulse h-[400px] shadow-sm"
                      />
                    ))
                  : featuredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                          onAdd={handleAddToCart}
                      />
                    ))}
            </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}