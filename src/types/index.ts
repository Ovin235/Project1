export interface Product {
  id: string
  product: string
  price: number
  description: string
  tags: string[]
  quantity: number
  category: string
  backorders: boolean
  image_url: string
}

export interface User {
  id: string
  email: string
  firstname: string
  lastname: string
  phone: string
  createdAt: string
}

export interface Account {
  id: string
  email: string
  firstname: string
  lastname: string
  phone: string
  createdAt: string
  passwordHash: string
}

export interface WhitelistUser {
  email: string
  passwordHash: string
}

export interface Order {
  id: string
  createdAt: string
  userId: string
  items: {
    product_id: string
    qty: number
    price_each_at_add: number
  }[]
  subtotal: number
  gst: number
  total: number
  status: 'PREPARING' | 'DISPATCHED' | 'DELIVERED'
  trackingCode: string
}

export interface SavedItem {
  product_id: string
}