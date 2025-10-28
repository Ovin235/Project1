import React from 'react'
import { Link } from 'react-router-dom'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-50 border-t">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">
              Shop
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link
                  to="/catalogue"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogue?tag=promo"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Special Offers
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogue?category=Groceries"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Groceries
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">
              Account
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link
                  to="/account"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Cart
                </Link>
              </li>
              <li>
                <Link
                  to="/account"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">
              Help
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link
                  to="/faq"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link
                  to="/returns"
                  className="text-base text-gray-500 hover:text-gray-900"
                >
                  Returns Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-600 tracking-wider uppercase">
              Contact
            </h3>
            <ul className="mt-4 space-y-4">
              <li className="flex items-center text-gray-500">
                <svg
                  className="h-6 w-6 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                support@pow.com
              </li>
              <li className="flex items-center text-gray-500">
                <svg
                  className="h-6 w-6 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                1-800-QUICK-SHOP
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-200 pt-8">
          <div className="text-center space-y-2">
            <p className="text-base text-gray-400">
              © {new Date().getFullYear()} POW. All rights reserved.
            </p>
            <p className="text-xs text-gray-400">
              Images sourced via{' '}
              <a
                href="https://openverse.org/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-gray-500"
              >
                Openverse
              </a>{' '}(Creative Commons content). This site is a demo and not for commercial use.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}