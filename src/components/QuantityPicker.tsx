import React from 'react'

interface QuantityPickerProps {
  value: number
  max: number
  onChange: (quantity: number) => void
  allowBackorder?: boolean
  className?: string
}

export const QuantityPicker: React.FC<QuantityPickerProps> = ({
  value,
  max,
  onChange,
  allowBackorder = false,
  className = '',
}) => {
  const isDisabled = !allowBackorder && value >= max

  const increment = () => {
    if (!isDisabled) {
      onChange(value + 1)
    }
  }

  const decrement = () => {
    if (value > 1) {
      onChange(value - 1)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10)
    if (!isNaN(newValue) && newValue >= 1) {
      if (allowBackorder || newValue <= max) {
        onChange(newValue)
      } else {
        onChange(max)
      }
    }
  }

  return (
    <div className={`flex items-center border rounded-lg ${className}`}>
      <button
        type="button"
        onClick={decrement}
        disabled={value <= 1}
        className={`px-3 py-2 ${
          value <= 1
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 12H4"
          />
        </svg>
      </button>

      <input
        type="number"
        min="1"
        value={value}
        onChange={handleChange}
        className="w-12 text-center border-x px-0 py-2 focus:outline-none"
      />

      <button
        type="button"
        onClick={increment}
        disabled={isDisabled}
        className={`px-3 py-2 ${
          isDisabled
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </button>

      {!allowBackorder && value >= max && (
        <span className="ml-2 text-sm text-orange-600">Max quantity</span>
      )}
    </div>
  )
}