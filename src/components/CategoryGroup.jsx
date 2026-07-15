import { useState, useMemo } from 'react'

export default function CategoryGroup({ categories, selectedItems, onToggle }) {
  const [activeCategory, setActiveCategory] = useState('全部')
  const [searchText, setSearchText] = useState('')

  const allItems = useMemo(() => categories.flatMap(c => c.items), [categories])

  const filteredItems = useMemo(() => {
    let items = activeCategory === '全部' ? allItems : (categories.find(c => c.name === activeCategory)?.items || [])
    if (searchText.trim()) {
      const kw = searchText.trim()
      items = items.filter(item => item.includes(kw))
    }
    return items
  }, [activeCategory, searchText, categories, allItems])

  return (
    <div>
      <div className="relative mb-3">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'var(--c-text-light)' }}>🔍</span>
        <input
          type="text"
          value={searchText}
          onChange={e => { setSearchText(e.target.value); setActiveCategory('全部') }}
          placeholder="搜索食材..."
          className="w-full pl-10 pr-3 py-3 rounded-xl text-sm outline-none transition-all"
          style={{
            background: 'var(--c-bg)',
            color: 'var(--c-text)',
            border: '1px solid var(--c-border)',
          }}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 -mx-1 px-1 scrollbar-none">
        {['全部', ...categories.map(c => c.name)].map(name => (
          <button
            key={name}
            onClick={() => setActiveCategory(name)}
            className="shrink-0 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all active:scale-95"
            style={{
              background: activeCategory === name ? 'var(--c-primary)' : 'var(--c-border)',
              color: activeCategory === name ? '#fff' : 'var(--c-text-secondary)',
            }}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="max-h-64 overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 text-sm" style={{ color: 'var(--c-text-light)' }}>没有匹配的食材</div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {filteredItems.map((item, i) => {
              const selected = selectedItems.includes(item)
              return (
                <button
                  key={item}
                  onClick={() => onToggle(item)}
                  className="px-2 py-3 rounded-xl text-sm text-center border transition-all active:scale-95 animate-fade-in"
                  style={{
                    background: selected ? 'var(--c-primary-bg)' : 'var(--c-surface)',
                    color: selected ? 'var(--c-primary-dark)' : 'var(--c-text-secondary)',
                    borderColor: selected ? 'var(--c-primary-light)' : 'var(--c-border)',
                    fontWeight: selected ? 500 : 400,
                    animationDelay: `${i * 0.02}s`,
                    minHeight: '48px',
                  }}
                >
                  {item}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
