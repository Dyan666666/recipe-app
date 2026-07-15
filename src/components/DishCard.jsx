import { useState, useEffect } from 'react'
import { searchFoodImage } from '../api/unsplash'

export default function DishCard({ dish, isFavorited, onToggleFavorite, hideActions }) {
  const [imageUrl, setImageUrl] = useState(null)
  const [loadingImage, setLoadingImage] = useState(true)
  const [heartAnim, setHeartAnim] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoadingImage(true)
    const keyword = dish.imageKeyword || dish.name
    searchFoodImage(keyword).then(url => {
      if (!cancelled) { setImageUrl(url); setLoadingImage(false) }
    })
    return () => { cancelled = true }
  }, [dish.name, dish.imageKeyword])

  const handleSwapImage = async () => {
    setLoadingImage(true)
    const keyword = dish.imageKeyword || dish.name
    const url = await searchFoodImage(keyword)
    setImageUrl(url)
    setLoadingImage(false)
  }

  const handleFavorite = () => {
    setHeartAnim(true)
    setTimeout(() => setHeartAnim(false), 400)
    onToggleFavorite?.()
  }

  return (
    <div
      className="rounded-2xl overflow-hidden animate-fade-in"
      style={{ background: 'var(--c-surface)', boxShadow: '0 2px 12px var(--c-shadow)' }}
    >
      {/* Image */}
      <div className="h-48 flex items-center justify-center relative" style={{ background: 'var(--c-bg)' }}>
        {loadingImage ? (
          <span className="text-sm" style={{ color: 'var(--c-text-light)' }}>加载图片...</span>
        ) : imageUrl ? (
          <img src={imageUrl} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl opacity-40">🍽</span>
        )}
        {!hideActions && (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            <button
              onClick={handleSwapImage}
              className="text-sm px-3 py-2 rounded-full transition-all active:scale-90"
              style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--c-text-secondary)', border: '1px solid var(--c-border)' }}
            >
              🔄 换一张
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-base" style={{ color: 'var(--c-text)' }}>{dish.name}</h4>
          <button
            onClick={handleFavorite}
            className={`shrink-0 text-xl transition-all active:scale-90 ${heartAnim ? 'animate-heart' : ''}`}
          >
            <span style={{ color: isFavorited ? 'var(--c-heart)' : 'var(--c-text-light)' }}>
              {isFavorited ? '❤️' : '🤍'}
            </span>
          </button>
        </div>

        {/* Section: Ingredients */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium" style={{ color: 'var(--c-text-secondary)' }}>📝 食材</span>
            <div className="flex-1" style={{ height: 1, background: 'var(--c-border)' }} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {dish.ingredients?.map(ing => (
              <span
                key={ing.name}
                className="text-sm px-3 py-1 rounded-lg"
                style={{ background: 'var(--c-bg)', color: 'var(--c-text-secondary)' }}
              >
                {ing.name} {ing.amount}
              </span>
            ))}
          </div>
        </div>

        {/* Section: Steps */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium" style={{ color: 'var(--c-text-secondary)' }}>👩‍🍳 做法</span>
            <div className="flex-1" style={{ height: 1, background: 'var(--c-border)' }} />
          </div>
          <ol className="space-y-2">
            {dish.steps?.map((step, i) => (
              <li key={i} className="text-sm flex gap-2" style={{ color: 'var(--c-text)' }}>
                <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium"
                  style={{ background: 'var(--c-primary-bg)', color: 'var(--c-primary-dark)' }}>
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Section: Tips */}
        {dish.tips && (
          <div className="text-sm px-4 py-3 rounded-xl italic" style={{ background: 'var(--c-primary-bg)', color: 'var(--c-accent)' }}>
            💡 {dish.tips}
          </div>
        )}
      </div>
    </div>
  )
}
