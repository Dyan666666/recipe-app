export default function MealCard({ mealType, mealData, onViewDetail }) {
  if (!mealData) return null

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-gray-800">
          {mealType === 'lunch' ? '🍚 午餐' : '🌙 晚餐'}
        </h3>
        <span className="text-xs text-gray-400">{mealData.dishes?.length || 0} 道菜</span>
      </div>

      {mealData.description && (
        <p className="text-sm text-gray-500 mb-2">{mealData.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        {mealData.dishes?.map(dish => (
          <span key={dish.name} className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full">
            {dish.name}
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onViewDetail(mealType)}
          className="text-xs text-orange-600 border border-orange-200 px-3 py-1 rounded-full active:bg-orange-50"
        >
          查看详情
        </button>
      </div>
    </div>
  )
}
