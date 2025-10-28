import { createBrowserRouter } from 'react-router-dom'
import { Landing } from '@/pages/Landing'
import { Catalogue } from '@/pages/Catalogue'
import { Cart } from '@/pages/Cart'
import { Checkout } from '@/pages/Checkout'
import { OrderConfirmation } from '@/pages/OrderConfirmation'
import { Account } from '@/pages/Account'
import { CreateAccount } from '@/pages/CreateAccount'
import { ProductDetails } from '@/pages/ProductDetails'
import { SignIn } from '@/pages/SignIn'
import { NotFound } from '@/pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Landing />,
  },
  {
    path: '/sign-in',
    element: <SignIn />,
  },
  {
    path: '/catalogue',
    element: <Catalogue />,
  },
  {
    path: '/cart',
    element: <Cart />,
  },
  {
    path: '/checkout',
    element: <Checkout />,
  },
  {
    path: '/product/:productId',
    element: <ProductDetails />,
  },
  {
    path: '/order/:orderId',
    element: <OrderConfirmation />,
  },
  {
    path: '/account',
    element: <Account />,
  },
  {
    path: '/create-account',
    element: <CreateAccount />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
])