import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { EmptyState } from '@/components/EmptyState'
import { getProducts } from '@/lib/api'
import { getUserProfile, getOrdersForUser, removeUserProfile } from '@/lib/storage'
import { useCartStore } from '@/store/cartSlice'
import { formatCurrency } from '@/lib/currency'
import dayjs from 'dayjs'

export const Account: React.FC = () => {
  const navigate = useNavigate()
  const profile = getUserProfile()
  const orders = profile ? getOrdersForUser(profile.id) : []
  const addToCart = useCartStore(state => state.addToCart)
  const clearCart = useCartStore(state => state.clearCart)
  const handleLogout = () => {
    removeUserProfile()
    clearCart()
    navigate('/')
  }

  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })

  const handleReorder = (orderId: string) => {
    if (!productsData?.items) return

  const order = orders.find(o => o.id === orderId)
    if (!order) return

    // Add all items back to cart
    order.items.forEach(item => {
      const product = productsData.items.find(p => p.id === item.product_id)
      if (product && product.quantity > 0) {
        // Only add if product still exists and is in stock
        const quantity = Math.min(item.qty, product.quantity)
        addToCart(product, quantity)
      }
    })

    navigate('/cart')
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <EmptyState
            title="No Account Found"
            description="Create an account to track your orders and save your preferences."
            actionText="Sign in / Create"
            actionLink="/create-account"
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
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
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            {/* Profile Section */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-2xl font-medium text-primary-700">
                      {profile.firstname[0]}
                      {profile.lastname[0]}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-gray-900">
                      {profile.firstname} {profile.lastname}
                    </h2>
                    <p className="text-sm text-gray-600">{profile.email}</p>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <span className="text-gray-600">Member since</span>
                    <p className="font-medium text-gray-900">
                      {dayjs(profile.createdAt).format('MMMM D, YYYY')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone</span>
                    <p className="font-medium text-gray-900">{profile.phone}</p>
                  </div>
                  <div className="pt-2">
                    <button onClick={handleLogout} className="btn-secondary w-full">Logout</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Order History */}
            <div className="lg:col-span-8 mt-8 lg:mt-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Order History
              </h2>

              {orders.length === 0 ? (
                <EmptyState
                  title="No Orders Yet"
                  description="When you place orders, they will appear here."
                  actionText="Start Shopping"
                  actionLink="/catalogue"
                />
              ) : (
                <div className="space-y-6">
                  {orders.map(order => (
                    <div
                      key={order.id}
                      className="bg-white rounded-lg shadow-sm p-6"
                    >
                      <div className="flex flex-wrap gap-4 items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            Order #{order.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Placed on{' '}
                            {dayjs(order.createdAt).format('MMMM D, YYYY')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            Total: {formatCurrency(order.total)}
                          </p>
                          <p className="text-sm text-gray-600">
                            Tracking: {order.trackingCode}
                          </p>
                        </div>
                      </div>

                      {/* Order Status */}
                      <div className="mb-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'DISPATCHED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="flex gap-4">
                        <Link
                          to={`/order/${order.id}`}
                          className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleReorder(order.id)}
                          className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                        >
                          Reorder
                        </button>
                      </div>
                    </div>
                  ))}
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