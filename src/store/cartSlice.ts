import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Product } from '../types'

interface CartItem {
  product_id: string
  qty: number
  price_each_at_add: number
}

interface CartTotals {
  subtotal: number
  gst: number
  total: number
}

interface CartStore {
  items: CartItem[]
  totals: CartTotals
  addToCart: (product: Product, qty: number) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, qty: number) => void
  clearCart: () => void
  recalculateTotals: () => void
}

const calculateTotals = (items: CartItem[]): CartTotals => {
  const subtotal = items.reduce((acc, item) => acc + (item.price_each_at_add * item.qty), 0)
  const gst = subtotal * 0.1 // 10% GST
  const total = subtotal + gst
  
  return {
    subtotal,
    gst,
    total
  }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      totals: { subtotal: 0, gst: 0, total: 0 },
      
      addToCart: (product: Product, qty: number) => {
        set((state) => {
          const existingItem = state.items.find(item => item.product_id === product.id)
          
          if (existingItem) {
            const updatedItems = state.items.map(item =>
              item.product_id === product.id
                ? { ...item, qty: item.qty + qty }
                : item
            )
            
            return {
              items: updatedItems,
              totals: calculateTotals(updatedItems)
            }
          }
          
          const newItems = [...state.items, {
            product_id: product.id,
            qty,
            price_each_at_add: product.price
          }]
          
          return {
            items: newItems,
            totals: calculateTotals(newItems)
          }
        })
      },
      
      removeFromCart: (productId: string) => {
        set((state) => {
          const newItems = state.items.filter(item => item.product_id !== productId)
          return {
            items: newItems,
            totals: calculateTotals(newItems)
          }
        })
      },
      
      updateQuantity: (productId: string, qty: number) => {
        set((state) => {
          const newItems = state.items.map(item =>
            item.product_id === productId
              ? { ...item, qty }
              : item
          )
          return {
            items: newItems,
            totals: calculateTotals(newItems)
          }
        })
      },
      
      clearCart: () => {
        set({ items: [], totals: { subtotal: 0, gst: 0, total: 0 } })
      },
      
      recalculateTotals: () => {
        set((state) => ({
          ...state,
          totals: calculateTotals(state.items)
        }))
      }
    }),
    {
      name: 'ls_cart_v1'
    }
  )
)