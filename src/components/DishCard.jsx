import { useState, useEffect } from 'react'
import { searchFoodImage } from '../api/unsplash'

export default function DishCard({ dish }) {
  const [imageUrl, setImageUrl] = useState(null)
  const [loadingImage, setLoadingImage] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoadingImage(true)
    searchFoodImage(dish.name).then(url => {
      if (!cancelled) {
        setImageUrl(url)
        setLoadingImage(false)
      }
    })
    return () => { cancelled = true }
  }, [dish.name])

  const handleSwapImage = async () => {
    setLoadingImage(true)
    const url = await searchFoodImage(dish.name)
    setImageUrl(url)
    setLoadingImage(false)
  }

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      {/* Image */}
      <div className="h-40 bg-gray-100 flex items-center justify-center relative">
        {loadingImage ? (
          <span className="text-gray-300 text-sm">加载图片...</span>
        ) : imageUrl ? (
          <img src={imageUrl} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-gray-300 text-3xl">🍽</span>
        )}
        <button
          onClick={handleSwapImage}
          className="absolute bottom-2 right-2 text-xs bg-white/80 px-2 py-1 rounded-full shadow"
        >
          换一张
        </button>
      </div>

      {/* Content */}
      <div className="p-3 space-y-2">
        <h4 className="font-semibold text-gray-800">{dish.name}</h4>

        {/* Ingredients */}
        <div>
          <span className="text-xs text-gray-500 font-medium">食材：</span>
          <div className="flex flex-wrap gap-1 mt-0.5">
            {dish.ingredients?.map(ing => (
              <span key={ing.name} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                {ing.name} {ing.amount}
              </span>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div>
          <span className="text-xs text-gray-500 font-medium">做法：</span>
          <ol className="mt-0.5 space-y-1">
            {dish.steps?.map((step, i) => (
              <li key={i} className="text-xs text-gray-600 flex gap-1">
                <span className="text-orange-500 shrink-0">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Tips */}
        {dish.tips && (
          <div className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded italic">
            💡 {dish.tips}
          </div>
        )}
      </div>
    </div>
  )
}
