import React from 'react'
import { formatCurrency } from '@/lib/currency'

interface PriceSliderProps {
  min: number
  max: number
  value: { min: number; max: number }
  onChange: (range: { min: number; max: number }) => void
}

export const PriceSlider: React.FC<PriceSliderProps> = ({
  min,
  max,
  value,
  onChange,
}) => {
  const [localValue, setLocalValue] = React.useState(value)

  React.useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = Number(e.target.value)
    const clamped = Math.max(min, Math.min(raw, max))
    const newMin = Math.min(clamped, localValue.max)
    setLocalValue((prev) => {
      const next = { ...prev, min: newMin }
      return next
    })
    onChange({ min: newMin, max: localValue.max })
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = Number(e.target.value)
    const clamped = Math.max(min, Math.min(raw, max))
    const newMax = Math.max(clamped, localValue.min)
    setLocalValue((prev) => {
      const next = { ...prev, max: newMax }
      return next
    })
    onChange({ min: localValue.min, max: newMax })
  }

  const handleBlur = () => {
    onChange(localValue)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-600">
          {formatCurrency(localValue.min)}
        </span>
        <span className="text-sm text-gray-600">
          {formatCurrency(localValue.max)}
        </span>
      </div>

      <div className="relative h-2">
        <div className="absolute w-full h-2 bg-gray-200 rounded"></div>
        <div
          className="absolute h-2 bg-primary-500 rounded"
          style={{
            left: `${((localValue.min - min) / (max - min)) * 100}%`,
            right: `${100 - ((localValue.max - min) / (max - min)) * 100}%`,
          }}
        ></div>
        <input
          type="range"
          min={min}
          max={max}
          value={localValue.min}
          onChange={handleMinChange}
          onBlur={handleBlur}
          step={0.01}
          className="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto cursor-pointer"
          style={{ zIndex: 2 }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={localValue.max}
          onChange={handleMaxChange}
          onBlur={handleBlur}
          step={0.01}
          className="absolute w-full h-2 appearance-none bg-transparent pointer-events-auto cursor-pointer"
          style={{ zIndex: 2 }}
        />
      </div>
    </div>
  )
}