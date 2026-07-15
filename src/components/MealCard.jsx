import { useState, useEffect } from 'react'
import { searchFoodImage } from '../api/unsplash'

export default function MealCard({ mealType, mealData, onViewDetail }) {
  if (!mealData) return null

  return (
    <button
      onClick={() => onViewDetail(mealType)}
      className="w-full text-left rounded-2xl overflow-hidden animate-fade-in transition-all active:scale-[0.99]"
      style={{ background: 'var(--c-surface)', boxShadow: '0 2px 12px var(--c-shadow)' }}
    >
      <div className="px-4 pt-3.5 pb-3">
        <h3 className="font-semibold text-base mb-3" style={{ color: 'var(--c-text)' }}>
          {mealType === 'lunch' ? '🥗 午餐' : '🌙 晚餐'}
        </h3>

        <div className="space-y-2">
          {mealData.dishes?.map((dish, i) => (
            <DishRow key={dish.name} dish={dish} index={i} />
          ))}
        </div>

        {mealData.description && (
          <p className="text-sm mt-2.5" style={{ color: 'var(--c-text-secondary)' }}>
            {mealData.description}
          </p>
        )}
      </div>
    </button>
  )
}

function DishRow({ dish, index }) {
  const [imageUrl, setImageUrl] = useState(null)

  useEffect(() => {
    let cancelled = false
    const keyword = dish.imageKeyword || dish.name
    searchFoodImage(keyword).then(url => {
      if (!cancelled) setImageUrl(url)
    })
    return () => { cancelled = true }
  }, [dish.name, dish.imageKeyword])

  return (
    <div
      className="flex items-center gap-3 rounded-xl overflow-hidden animate-fade-in"
      style={{
        background: 'var(--c-bg)',
        animationDelay: `${index * 0.05}s`,
      }}
    >
      <div className="w-16 h-16 shrink-0 flex items-center justify-center overflow-hidden rounded-xl" style={{ background: 'var(--c-primary-bg)' }}>
        {imageUrl ? (
          <img src={imageUrl} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl opacity-40">🍳</span>
        )}
      </div>
      <div className="flex-1 min-w-0 py-2 pr-3">
        <p className="text-base font-medium" style={{ color: 'var(--c-text)' }}>{dish.name}</p>
        <p className="text-sm mt-0.5 truncate" style={{ color: 'var(--c-text-light)' }}>
          {dish.ingredients?.map(i => i.name).join('、') || ' '}
        </p>
      </div>
    </div>
  )
}
