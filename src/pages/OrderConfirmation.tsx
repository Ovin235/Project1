import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getProducts } from '@/lib/api'
import { getOrders } from '@/lib/storage'
import { formatCurrency } from '@/lib/currency'
import dayjs from 'dayjs'

export const OrderConfirmation: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>()
  const order = React.useMemo(() => {
    const orders = getOrders()
    return orders.find(o => o.id === orderId)
  }, [orderId])

  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })

  const orderItems = React.useMemo(() => {
    if (!productsData?.items || !order) return []
    
    return order.items.map(item => ({
      ...item,
      product: productsData.items.find(p => p.id === item.product_id)!
    })).filter(item => item.product)
  }, [productsData, order])

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Order Not Found
            </h1>
            <p className="text-gray-600 mb-6">
              We couldn't find the order you're looking for.
            </p>
            <Link
              to="/account"
              className="text-primary-600 hover:text-primary-700"
            >
              View All Orders
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const timelineSteps = [
    { status: 'PREPARING', label: 'Order Preparing' },
    { status: 'DISPATCHED', label: 'Order Dispatched' },
    { status: 'DELIVERED', label: 'Order Delivered' },
  ]
  
  const currentStepIndex = timelineSteps.findIndex(step => 
    step.status === order.status
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Order Confirmed!
            </h1>
            <p className="text-gray-600">
              Thank you for your order. We'll send you shipping updates via email.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-1">
                  Order #{order.id.slice(0, 8)}
                </h2>
                <p className="text-sm text-gray-600">
                  Placed on {dayjs(order.createdAt).format('MMMM D, YYYY')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 mb-1">
                  Tracking Number
                </p>
                <p className="text-sm text-gray-600">{order.trackingCode}</p>
              </div>
            </div>

            {/* Order Timeline */}
            <div className="mb-8">
              <div className="relative">
                <div className="absolute left-0 top-4 h-0.5 w-full bg-gray-200">
                  <div
                    className="absolute left-0 top-0 h-full bg-primary-600 transition-all duration-500"
                    style={{ width: `${(currentStepIndex / 2) * 100}%` }}
                  />
                </div>
                <div className="relative flex justify-between">
                  {timelineSteps.map((step, index) => (
                    <div
                      key={step.status}
                      className="flex flex-col items-center"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          index <= currentStepIndex
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {index <= currentStepIndex ? (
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
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-gray-600">
                        {step.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Order Items
              </h3>
              <div className="space-y-4">
                {orderItems.map(({ product, qty, price_each_at_add }) => (
                  <div
                    key={product.id}
                    className="flex items-center py-4 border-b border-gray-200 last:border-0"
                  >
                    <img
                      src={product.image_url}
                      alt={product.product}
                      className="w-16 h-16 object-cover rounded-md"
                    />
                    <div className="ml-4 flex-grow">
                      <h4 className="text-sm font-medium text-gray-900">
                        {product.product}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Qty: {qty} × {formatCurrency(price_each_at_add)}
                      </p>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(qty * price_each_at_add)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="border-t border-gray-200 pt-6 mt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>GST (10%)</span>
                  <span>{formatCurrency(order.gst)}</span>
                </div>
                <div className="flex justify-between text-base font-medium text-gray-900 pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <Link
              to="/account"
              className="text-primary-600 hover:text-primary-700"
            >
              View Order History
            </Link>
            <Link
              to="/catalogue"
              className="text-primary-600 hover:text-primary-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}