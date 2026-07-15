import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import { getFavorites, removeFavorite } from '../db'
import { searchFoodImage } from '../api/unsplash'

export default function FavoritesSheet({ isOpen, onClose, onViewRecipe }) {
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    if (isOpen) {
      getFavorites().then(setFavorites)
    }
  }, [isOpen])

  const handleRemove = async (id) => {
    await removeFavorite(id)
    setFavorites(prev => prev.filter(f => f.id !== id))
  }

  const handleClick = async (fav) => {
    const singleDishRecipe = {
      date: fav.date,
      [fav.mealType]: {
        dishes: [fav.dish],
        description: `${fav.mealType === 'lunch' ? '午餐' : '晚餐'} - 收藏的菜品`,
      },
    }
    onViewRecipe(singleDishRecipe, fav.mealType)
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="我的收藏">
      {favorites.length === 0 ? (
        <div className="text-center py-12 animate-fade-in">
          <div className="text-4xl mb-3 opacity-40">❤️</div>
          <p className="text-sm" style={{ color: 'var(--c-text-light)' }}>暂无收藏</p>
          <p className="text-sm mt-1" style={{ color: 'var(--c-text-light)' }}>在食谱详情页点击红心即可收藏</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {favorites.map((fav, idx) => (
            <FavItem key={fav.id} fav={fav} index={idx} onClick={handleClick} onRemove={handleRemove} />
          ))}
        </div>
      )}
    </BottomSheet>
  )
}

function FavItem({ fav, index, onClick, onRemove }) {
  const [imageUrl, setImageUrl] = useState(null)

  useEffect(() => {
    let cancelled = false
    const keyword = fav.dish?.imageKeyword || fav.dish?.name || ''
    if (!keyword) return
    searchFoodImage(keyword).then(url => {
      if (!cancelled) setImageUrl(url)
    })
    return () => { cancelled = true }
  }, [fav.dish?.imageKeyword, fav.dish?.name])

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
        onClick={() => onClick(fav)}
        className="w-full text-left px-4 py-3.5 transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 shrink-0 rounded-xl flex items-center justify-center overflow-hidden"
            style={{ background: 'var(--c-primary-bg)' }}
          >
            {imageUrl ? (
              <img src={imageUrl} alt={fav.dish?.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl">🍳</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-medium" style={{ color: 'var(--c-text)' }}>{fav.dish?.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs" style={{ color: 'var(--c-text-light)' }}>{fav.date}</span>
              <span
                className="text-xs px-1.5 py-0.5 rounded"
                style={{
                  background: 'var(--c-primary-bg)',
                  color: 'var(--c-primary-dark)',
                }}
              >
                {fav.mealType === 'lunch' ? '午餐' : '晚餐'}
              </span>
            </div>
            {fav.dish?.ingredients && (
              <p className="text-xs mt-1 truncate" style={{ color: 'var(--c-text-light)' }}>
                {fav.dish.ingredients.map(i => i.name).join('、')}
              </p>
            )}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onRemove(fav.id) }}
            className="shrink-0 text-sm px-3 py-1.5 rounded-full transition-all active:scale-90"
            style={{ color: 'var(--c-heart)', background: 'var(--c-heart-bg)' }}
          >
            取消
          </button>
        </div>
      </button>
    </div>
  )
}
