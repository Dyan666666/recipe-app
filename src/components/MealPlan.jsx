import MealCard from './MealCard'

export default function MealPlan({ recipe, loading, onViewDetail }) {
  if (loading) {
    return (
      <div className="mt-6 text-center py-12" style={{ color: 'var(--c-text-light)' }}>
        <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-3" style={{ borderColor: 'var(--c-primary)', borderTopColor: 'transparent' }} />
        <p className="text-sm">加载中...</p>
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="mt-8 text-center py-8 animate-fade-in">
        <div className="text-6xl mb-4 opacity-60">🍽</div>
        <p className="text-sm font-medium" style={{ color: 'var(--c-text-secondary)' }}>今天还没有食谱</p>
        <p className="text-sm mt-1.5" style={{ color: 'var(--c-text-light)' }}>点下方按钮，让 AI 为你生成吧</p>
      </div>
    )
  }

  return (
    <div className="mt-2 space-y-3">
      <MealCard mealType="lunch" mealData={recipe.lunch} onViewDetail={onViewDetail} />
      <MealCard mealType="dinner" mealData={recipe.dinner} onViewDetail={onViewDetail} />
    </div>
  )
}
