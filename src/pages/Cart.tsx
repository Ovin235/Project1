import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { EmptyState } from '@/components/EmptyState'
import { QuantityPicker } from '@/components/QuantityPicker'
import { useCartStore } from '@/store/cartSlice'
import { getProducts } from '@/lib/api'
import { formatCurrency } from '@/lib/currency'

export const Cart: React.FC = () => {
  const navigate = useNavigate()
  const { items, totals, updateQuantity, removeFromCart } = useCartStore()
  
  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })

  const cartItems = React.useMemo(() => {
    if (!productsData?.items || items.length === 0) return []
    
    return items.map(cartItem => {
      const product = productsData.items.find(p => p.id === cartItem.product_id)
      return {
        ...cartItem,
        product: product!
      }
    }).filter(item => item.product) // Remove items where product wasn't found
  }, [productsData, items])

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <EmptyState
            title="Your cart is empty"
            description="Looks like you haven't added any products yet."
            actionText="Start Shopping"
            actionLink="/catalogue"
            icon={
              <svg
                className="w-12 h-12"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            }
          />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-8">
              <div className="space-y-6">
                {cartItems.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex gap-6 p-4 bg-white rounded-lg shadow-sm"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      className="w-24 h-24 flex-shrink-0"
                    >
                      <img
                        src={product.image_url}
                        alt={product.product}
                        className="w-full h-full object-cover rounded-md"
                      />
                    </Link>

                    <div className="flex-grow">
                      <Link
                        to={`/product/${product.id}`}
                        className="text-lg font-medium text-gray-900 hover:text-primary-600"
                      >
                        {product.product}
                      </Link>
                      
                      <div className="mt-1 text-sm text-gray-500">
                        {product.description}
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="text-lg font-medium text-gray-900">
                          {formatCurrency(product.price * qty)}
                        </div>

                        <div className="flex items-center space-x-4">
                          <QuantityPicker
                            value={qty}
                            max={product.quantity}
                            onChange={(newQty) =>
                              updateQuantity(product.id, newQty)
                            }
                            allowBackorder={product.backorders}
                          />

                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 mt-8 lg:mt-0">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatCurrency(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>GST (10%)</span>
                    <span>{formatCurrency(totals.gst)}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between text-lg font-medium text-gray-900">
                      <span>Total</span>
                      <span>{formatCurrency(totals.total)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full mt-6 btn-primary"
                >
                  Proceed to Checkout
                </button>

                <Link
                  to="/catalogue"
                  className="block mt-4 text-center text-primary-600 hover:text-primary-700"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}