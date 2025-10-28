import React from 'react'

interface TagChipsProps {
  availableTags: string[]
  selectedTags: string[]
  onChange: (tags: string[]) => void
}

export const TagChips: React.FC<TagChipsProps> = ({
  availableTags,
  selectedTags,
  onChange,
}) => {
  const toggleTag = (tag: string) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag]
    onChange(newTags)
  }

  return (
    <div className="flex flex-wrap gap-2">
      {availableTags.map((tag) => (
        <button
          key={tag}
          onClick={() => toggleTag(tag)}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            selectedTags.includes(tag)
              ? 'bg-primary-100 text-primary-800 hover:bg-primary-200'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
          }`}
        >
          {tag}
        </button>
      ))}
    </div>
  )
}