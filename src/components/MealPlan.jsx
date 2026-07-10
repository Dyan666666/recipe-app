import MealCard from './MealCard'

export default function MealPlan({ recipe, loading, onViewDetail }) {
  if (loading) {
    return (
      <div className="mt-6 text-center text-gray-400 py-12">
        加载中...
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="mt-6 text-center text-gray-400 py-12">
        <div className="text-4xl mb-3">🍽</div>
        <p className="text-sm">今天还没有食谱</p>
        <p className="text-xs mt-1">点下方按钮，让 AI 为你生成吧</p>
      </div>
    )
  }

  return (
    <div className="mt-4 space-y-3">
      <MealCard
        mealType="lunch"
        mealData={recipe.lunch}
        onViewDetail={onViewDetail}
      />
      <MealCard
        mealType="dinner"
        mealData={recipe.dinner}
        onViewDetail={onViewDetail}
      />
    </div>
  )
}
