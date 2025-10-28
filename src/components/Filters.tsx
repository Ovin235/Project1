import React from 'react'
import { PriceSlider } from '@/components/PriceSlider'
import { TagChips } from '@/components/TagChips'

interface FiltersProps {
  categories: string[]
  tags: string[]
  selectedCategory: string
  selectedTags: string[]
  priceRange: { min: number; max: number }
  maxPrice: number
  onCategoryChange: (category: string) => void
  onTagsChange: (tags: string[]) => void
  onPriceChange: (range: { min: number; max: number }) => void
}

export const Filters: React.FC<FiltersProps> = ({
  categories,
  tags,
  selectedCategory,
  selectedTags,
  priceRange,
  maxPrice,
  onCategoryChange,
  onTagsChange,
  onPriceChange,
}) => {
  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Category</h3>
        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="input-primary w-full"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Tags Filter */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Tags</h3>
        <TagChips
          availableTags={tags}
          selectedTags={selectedTags}
          onChange={onTagsChange}
        />
      </div>

      {/* Price Range Filter */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Price Range</h3>
        <PriceSlider
          min={0}
          max={maxPrice}
          value={priceRange}
          onChange={onPriceChange}
        />
      </div>
    </div>
  )
}