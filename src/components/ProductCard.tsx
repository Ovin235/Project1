import React from 'react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '@/lib/currency'
import { Product } from '@/types'
import { RemoteImage } from './RemoteImage'

interface ProductCardProps {
  product: Product
  onAdd: (product: Product, quantity: number) => void
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd }) => {
  const isOutOfStock = product.quantity === 0
  const isLowStock = product.quantity <= 5

  return (
    <div className="relative flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
      <Link to={`/product/${product.id}`} className="relative overflow-hidden rounded-t-2xl">
        <RemoteImage
          productId={product.id}
          productName={product.product}
          src={product.image_url}
          width={600}
          height={600}
        />
        {isOutOfStock && !product.backorders && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-grow flex flex-col">
        <Link to={`/product/${product.id}`} className="hover:text-primary-700 transition-colors">
          <h3 className="font-medium text-lg mb-1 line-clamp-2">{product.product}</h3>
        </Link>
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>
        
        <div className="flex flex-wrap gap-1 mb-2">
          {product.tags.map(tag => (
            <span
              key={tag}
              className="inline-block px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xl font-bold">{formatCurrency(product.price)}</span>
            {isLowStock && !isOutOfStock && (
              <span className="text-sm text-orange-600">Only {product.quantity} left</span>
            )}
          </div>

          <button
            onClick={() => onAdd(product, 1)}
            disabled={isOutOfStock && !product.backorders}
            className={`w-full py-2 px-4 rounded-lg transition-colors ${
              isOutOfStock && !product.backorders
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {isOutOfStock && product.backorders
              ? 'Backorder'
              : isOutOfStock
              ? 'Out of Stock'
              : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}