import { useState } from 'react'

export default function CategoryGroup({ category, selectedItems, onToggle }) {
  const [expanded, setExpanded] = useState(false)
  const selectedCount = category.items.filter(i => selectedItems.includes(i)).length

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 text-sm font-medium"
      >
        <span>{category.name}</span>
        <span className="text-xs text-gray-400">
          {selectedCount > 0 ? `已选 ${selectedCount}` : ''}
          <span className="ml-2">{expanded ? '▲' : '▼'}</span>
        </span>
      </button>

      {expanded && (
        <div className="p-3 flex flex-wrap gap-2">
          {category.items.map(item => {
            const selected = selectedItems.includes(item)
            return (
              <button
                key={item}
                onClick={() => onToggle(item)}
                className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                  selected
                    ? 'bg-orange-100 text-orange-700 border-orange-300'
                    : 'bg-white text-gray-600 border-gray-200'
                }`}
              >{item}</button>
            )
          })}
        </div>
      )}
    </div>
  )
}
