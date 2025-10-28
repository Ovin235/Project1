import { User, Order, SavedItem, Account } from '../types'

type StorageKey = 'ls_user_v1' | 'ls_cart_v1' | 'ls_orders_v1' | 'ls_saved_v1' | 'ls_accounts_v1'

const get = <T>(key: StorageKey): T | null => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch (error) {
    console.error(`Error reading from localStorage[${key}]:`, error)
    return null
  }
}

const set = <T>(key: StorageKey, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error writing to localStorage[${key}]:`, error)
  }
}

const remove = (key: StorageKey): void => {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing localStorage[${key}]:`, error)
  }
}

// Typed wrappers
export const getUserProfile = (): User | null => get('ls_user_v1')
export const setUserProfile = (profile: User): void => set('ls_user_v1', profile)
export const removeUserProfile = (): void => remove('ls_user_v1')

export const getOrders = (): Order[] => get('ls_orders_v1') || []
export const setOrders = (orders: Order[]): void => set('ls_orders_v1', orders)
export const addOrder = (order: Order): void => {
  const orders = getOrders()
  setOrders([...orders, order])
}

export const getOrdersForUser = (userId: string): Order[] => {
  return getOrders().filter(o => o.userId === userId)
}

export const getSavedItems = (): SavedItem[] => get('ls_saved_v1') || []
export const setSavedItems = (items: SavedItem[]): void => set('ls_saved_v1', items)
export const addSavedItem = (productId: string): void => {
  const items = getSavedItems()
  if (!items.some(item => item.product_id === productId)) {
    setSavedItems([...items, { product_id: productId }])
  }
}
export const removeSavedItem = (productId: string): void => {
  const items = getSavedItems()
  setSavedItems(items.filter(item => item.product_id !== productId))
}

// Accounts storage (for locally created users)
export const getAccounts = (): Account[] => get('ls_accounts_v1') || []
export const setAccounts = (accounts: Account[]): void => set('ls_accounts_v1', accounts)
export const upsertAccount = (account: Account): void => {
  const accounts = getAccounts()
  const idx = accounts.findIndex(a => a.email.toLowerCase() === account.email.toLowerCase())
  if (idx >= 0) {
    accounts[idx] = account
  } else {
    accounts.push(account)
  }
  setAccounts(accounts)
}