import React from 'react'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import dayjs from 'dayjs'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { useCartStore } from '@/store/cartSlice'
import { addOrder, getUserProfile, setUserProfile } from '@/lib/storage'
import { formatCurrency } from '@/lib/currency'

const checkoutSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(2, 'First name is too short'),
  lastName: z.string().min(2, 'Last name is too short'),
  phone: z.string().regex(/^\+?[\d\s-]{8,}$/, 'Invalid phone number'),
  address1: z.string().min(5, 'Address is too short'),
  suburb: z.string().min(2, 'Suburb is too short'),
  state: z.string().min(2, 'State is too short'),
  postcode: z.string().regex(/^\d{4}$/, 'Invalid postcode'),
})

type CheckoutForm = z.infer<typeof checkoutSchema>

const steps = ['Contact', 'Delivery', 'Payment'] as const
type Step = typeof steps[number]

export const Checkout: React.FC = () => {
  const navigate = useNavigate()
  const { items, totals, clearCart } = useCartStore()
  const [activeStep, setActiveStep] = React.useState<Step>('Contact')
  const [formData, setFormData] = React.useState<Partial<CheckoutForm>>(() => {
    const profile = getUserProfile()
    return profile
      ? {
          email: profile.email,
          firstName: profile.firstname,
          lastName: profile.lastname,
          phone: profile.phone,
        }
      : {}
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [isProcessing, setIsProcessing] = React.useState(false)

  // Redirect to cart if empty
  React.useEffect(() => {
    if (items.length === 0) {
      navigate('/cart')
    }
  }, [items, navigate])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateStep = (step: Step): boolean => {
    const stepFields: Record<Step, (keyof CheckoutForm)[]> = {
      Contact: ['email', 'firstName', 'lastName', 'phone'],
      Delivery: ['address1', 'suburb', 'state', 'postcode'],
      Payment: [],
    }

    const fieldsToValidate = stepFields[step]
    const stepData = z.object(
      Object.fromEntries(
        fieldsToValidate.map((field) => [
          field,
          checkoutSchema.shape[field],
        ])
      )
    )

    try {
      stepData.parse(formData)
      return true
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {}
        error.errors.forEach((err) => {
          newErrors[err.path[0]] = err.message
        })
        setErrors(newErrors)
      }
      return false
    }
  }

  const handleNextStep = () => {
    if (!validateStep(activeStep)) return

    const currentIndex = steps.indexOf(activeStep)
    if (currentIndex < steps.length - 1) {
      setActiveStep(steps[currentIndex + 1])
    }
  }

  const handlePrevStep = () => {
    const currentIndex = steps.indexOf(activeStep)
    if (currentIndex > 0) {
      setActiveStep(steps[currentIndex - 1])
    }
  }

  const simulatePayment = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate 90% success rate
        resolve(Math.random() > 0.1)
      }, 2000)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep(activeStep)) return

    setIsProcessing(true)
    try {
      const success = await simulatePayment()
      
      if (success) {
        // Ensure we have a user profile; reuse existing if present
        const existing = getUserProfile()
        const userId = existing?.id || crypto.randomUUID()
        if (!existing) {
          setUserProfile({
            id: userId,
            email: formData.email!,
            firstname: formData.firstName!,
            lastname: formData.lastName!,
            phone: formData.phone!,
            createdAt: dayjs().toISOString(),
          })
        }

        // Create order scoped to user
        const order = {
          id: crypto.randomUUID(),
          createdAt: dayjs().toISOString(),
          userId,
          items,
          subtotal: totals.subtotal,
          gst: totals.gst,
          total: totals.total,
          status: 'PREPARING' as const,
          trackingCode: `TRK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        }

        addOrder(order)
        clearCart()
        navigate(`/order/${order.id}`)
      } else {
        setErrors({
          payment: 'Payment failed. Please try again.',
        })
        setActiveStep('Payment')
      }
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between relative">
              {steps.map((step, index) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        steps.indexOf(activeStep) >= index
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="mt-2 text-sm text-gray-600">{step}</div>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 ${
                        steps.indexOf(activeStep) > index
                          ? 'bg-primary-600'
                          : 'bg-gray-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Contact Details */}
            {activeStep === 'Contact' && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email || ''}
                    onChange={handleInputChange}
                    className="mt-1 input-primary w-full"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName || ''}
                      onChange={handleInputChange}
                      className="mt-1 input-primary w-full"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName || ''}
                      onChange={handleInputChange}
                      className="mt-1 input-primary w-full"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleInputChange}
                    className="mt-1 input-primary w-full"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>
            )}

            {/* Delivery Details */}
            {activeStep === 'Delivery' && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="address1"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Address
                  </label>
                  <input
                    type="text"
                    id="address1"
                    name="address1"
                    value={formData.address1 || ''}
                    onChange={handleInputChange}
                    className="mt-1 input-primary w-full"
                  />
                  {errors.address1 && (
                    <p className="mt-1 text-sm text-red-600">{errors.address1}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="suburb"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Suburb
                    </label>
                    <input
                      type="text"
                      id="suburb"
                      name="suburb"
                      value={formData.suburb || ''}
                      onChange={handleInputChange}
                      className="mt-1 input-primary w-full"
                    />
                    {errors.suburb && (
                      <p className="mt-1 text-sm text-red-600">{errors.suburb}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="state"
                      className="block text-sm font-medium text-gray-700"
                    >
                      State
                    </label>
                    <input
                      type="text"
                      id="state"
                      name="state"
                      value={formData.state || ''}
                      onChange={handleInputChange}
                      className="mt-1 input-primary w-full"
                    />
                    {errors.state && (
                      <p className="mt-1 text-sm text-red-600">{errors.state}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="postcode"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Postcode
                  </label>
                  <input
                    type="text"
                    id="postcode"
                    name="postcode"
                    value={formData.postcode || ''}
                    onChange={handleInputChange}
                    maxLength={4}
                    className="mt-1 input-primary w-full"
                  />
                  {errors.postcode && (
                    <p className="mt-1 text-sm text-red-600">{errors.postcode}</p>
                  )}
                </div>
              </div>
            )}

            {/* Payment Details */}
            {activeStep === 'Payment' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Order Summary
                  </h3>
                  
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
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">
                    This is a demo store. No real payment will be processed.
                    Click "Pay Now" to simulate a payment with 90% success rate.
                  </p>
                </div>

                {errors.payment && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <p className="text-sm text-red-600">{errors.payment}</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between pt-6">
              {activeStep !== 'Contact' && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="btn-secondary"
                >
                  Back
                </button>
              )}

              <button
                type={activeStep === 'Payment' ? 'submit' : 'button'}
                onClick={activeStep !== 'Payment' ? handleNextStep : undefined}
                disabled={isProcessing}
                className={`btn-primary ml-auto ${
                  isProcessing ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isProcessing ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Processing...
                  </span>
                ) : activeStep === 'Payment' ? (
                  'Pay Now'
                ) : (
                  'Next'
                )}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}