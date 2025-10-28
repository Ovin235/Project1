import React from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { QuantityPicker } from '../components/QuantityPicker'
import { RemoteImage } from '../components/RemoteImage'
import { getProducts } from '../lib/api'
import { formatCurrency } from '../lib/currency'
import { useCartStore } from '../store/cartSlice'
import type { Product } from '../types'

export const ProductDetails: React.FC = () => {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const addToCart = useCartStore((state) => state.addToCart)

  const { data: productsData, isLoading } = useQuery<{ version: number; items: Product[] }>({
    queryKey: ['products'],
    queryFn: getProducts,
  })

  const product: Product | undefined = React.useMemo(() => {
    return productsData?.items.find((p: Product) => p.id === productId)
  }, [productsData, productId])

  const [qty, setQty] = React.useState(1)

  const handleAdd = () => {
    if (!product) return
    addToCart(product, qty)
    navigate('/cart')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="aspect-square rounded-2xl bg-gray-100 animate-pulse" />
              <div className="space-y-4">
                <div className="h-8 w-2/3 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-1/2 bg-gray-100 rounded animate-pulse" />
                <div className="h-4 w-full bg-gray-100 rounded animate-pulse" />
                <div className="h-12 w-40 bg-gray-100 rounded animate-pulse" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h1>
            <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
            <Link to="/catalogue" className="text-primary-600 hover:text-primary-700">Back to Catalogue</Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const isOutOfStock = product.quantity === 0 && !product.backorders

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <nav className="text-sm mb-6 text-gray-600">
            <Link to="/">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/catalogue">Catalogue</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900">{product.product}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <RemoteImage
                productId={product.id}
                productName={product.product}
                src={product.image_url}
                width={800}
                height={800}
              />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.product}</h1>
              <div className="text-2xl font-semibold text-primary-700 mb-4">
                {formatCurrency(product.price)}
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {product.tags.map((tag: string) => (
                  <span key={tag} className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-gray-700 mb-6">{product.description}</p>

              <div className="flex items-center gap-4 mb-6">
                <QuantityPicker
                  value={qty}
                  max={product.quantity}
                  onChange={setQty}
                  allowBackorder={product.backorders}
                />
                {product.backorders && product.quantity === 0 && (
                  <span className="text-sm text-orange-600">Available on backorder</span>
                )}
                {!product.backorders && product.quantity <= 5 && product.quantity > 0 && (
                  <span className="text-sm text-orange-600">Only {product.quantity} left</span>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                  className={`btn-primary ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <Link to="/cart" className="btn-secondary">Go to Cart</Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
