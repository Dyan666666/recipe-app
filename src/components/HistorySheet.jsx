import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import { getRecentRecipes, getRecipe } from '../db'
import { searchFoodImage } from '../api/unsplash'

export default function HistorySheet({ isOpen, onClose, onViewRecipe }) {
  const [recipes, setRecipes] = useState([])

  useEffect(() => {
    if (isOpen) {
      getRecentRecipes(7).then(setRecipes)
    }
  }, [isOpen])

  const handleClick = async (date, mealType) => {
    const recipe = await getRecipe(date)
    if (recipe) {
      onViewRecipe(recipe, mealType)
    }
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="历史记录">
      {recipes.length === 0 ? (
        <div className="text-center py-12 animate-fade-in">
          <div className="text-4xl mb-3 opacity-40">📋</div>
          <p className="text-sm" style={{ color: 'var(--c-text-light)' }}>暂无历史记录</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recipes.map((r, idx) => (
            <HistoryCard key={r.date} recipe={r} index={idx} onClick={handleClick} />
          ))}
        </div>
      )}
    </BottomSheet>
  )
}

function HistoryCard({ recipe, index, onClick }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="rounded-2xl overflow-hidden animate-fade-in transition-all"
      style={{
        background: 'var(--c-surface)',
        boxShadow: '0 2px 8px var(--c-shadow)',
        animationDelay: `${index * 0.05}s`,
      }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-4 transition-all active:scale-[0.99]"
      >
        <span className="text-sm font-medium" style={{ color: 'var(--c-text)' }}>{recipe.date}</span>
        <span className="text-sm transition-transform" style={{ color: 'var(--c-text-light)', transform: expanded ? 'rotate(180deg)' : '' }}>▼</span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-2 animate-fade-in">
          {recipe.lunch && (
            <MealSection
              label="午餐"
              dishes={recipe.lunch.dishes}
              date={recipe.date}
              mealType="lunch"
              onClick={onClick}
            />
          )}
          {recipe.dinner && (
            <MealSection
              label="晚餐"
              dishes={recipe.dinner.dishes}
              date={recipe.date}
              mealType="dinner"
              onClick={onClick}
            />
          )}
          {recipe.settings && (
            <div className="flex gap-3 text-sm pt-1" style={{ color: 'var(--c-text-light)' }}>
              <span>{recipe.settings.people}人</span>
              <span>{recipe.settings.taste}</span>
              {recipe.settings.childFriendly && <span>👶 儿童友好</span>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function MealSection({ label, dishes, date, mealType, onClick }) {
  return (
    <div>
      <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--c-text-secondary)' }}>{label}</h4>
      <div className="space-y-1.5">
        {dishes?.map(dish => (
          <DishRow key={dish.name} dish={dish} date={date} mealType={mealType} onClick={onClick} />
        ))}
      </div>
    </div>
  )
}

function DishRow({ dish, date, mealType, onClick }) {
  const [imageUrl, setImageUrl] = useState(null)

  useEffect(() => {
    let cancelled = false
    const keyword = dish.imageKeyword || dish.name
    searchFoodImage(keyword).then(url => {
      if (!cancelled) setImageUrl(url)
    })
    return () => { cancelled = true }
  }, [dish.imageKeyword, dish.name])

  return (
    <button
      onClick={() => onClick(date, mealType)}
      className="w-full text-left flex items-center gap-3 rounded-xl px-3 py-2 transition-all active:scale-[0.99]"
      style={{ background: 'var(--c-bg)' }}
    >
      <div className="w-12 h-12 shrink-0 rounded-xl overflow-hidden flex items-center justify-center" style={{ background: 'var(--c-primary-bg)' }}>
        {imageUrl ? (
          <img src={imageUrl} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-lg">🍳</span>
        )}
      </div>
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--c-text)' }}>{dish.name}</p>
        <p className="text-xs" style={{ color: 'var(--c-text-light)' }}>
          {dish.ingredients?.slice(0, 3).map(i => i.name).join('、')}
        </p>
      </div>
    </button>
  )
}
