import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import MealPlan from './components/MealPlan'
import GenerateSheet from './components/GenerateSheet'
import DetailSheet from './components/DetailSheet'
import HistorySheet from './components/HistorySheet'
import { initDB, getTodayRecipe, getSettings, getYesterdayRecipe } from './db'

function getDateLabel() {
  const now = new Date()
  const dayNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return `${now.getMonth() + 1}月${now.getDate()}日 ${dayNames[now.getDay()]}`
}

export default function App() {
  const [todayRecipe, setTodayRecipe] = useState(null)
  const [settings, setSettings] = useState({ people: 2, taste: '清淡', childFriendly: false })
  const [activeSheet, setActiveSheet] = useState(null) // 'generate' | 'detail' | 'history'
  const [detailMealType, setDetailMealType] = useState('lunch')
  const [loading, setLoading] = useState(false)

  const loadData = useCallback(async () => {
    await initDB()
    const recipe = await getTodayRecipe()
    setTodayRecipe(recipe)
    const savedSettings = await getSettings()
    setSettings(savedSettings)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleRecipeGenerated = useCallback((recipe) => {
    setTodayRecipe(recipe)
    setActiveSheet(null)
  }, [])

  const handleViewDetail = useCallback((mealType) => {
    setDetailMealType(mealType)
    setActiveSheet('detail')
  }, [])

  const handleRecipeUpdated = useCallback((updatedRecipe) => {
    setTodayRecipe(updatedRecipe)
    setActiveSheet('detail')
  }, [])

  const dateLabel = getDateLabel()

  return (
    <div className="max-w-md mx-auto px-4 min-h-screen bg-gray-50 pb-8">
      <Header dateLabel={dateLabel} />

      <MealPlan
        recipe={todayRecipe}
        loading={loading}
        onViewDetail={handleViewDetail}
        onRefresh={loadData}
      />

      {/* Generate button */}
      <button
        onClick={() => setActiveSheet('generate')}
        className="w-full mt-6 bg-orange-500 text-white text-lg font-semibold py-3.5 rounded-xl shadow-lg active:bg-orange-600 transition-colors"
      >
        🍳 生成今日食谱
      </button>

      {/* History button */}
      <button
        onClick={() => setActiveSheet('history')}
        className="w-full mt-3 text-gray-500 text-sm py-2.5 border border-gray-200 rounded-xl active:bg-gray-100 transition-colors"
      >
        📋 历史记录
      </button>

      {/* Bottom Sheets */}
      <GenerateSheet
        isOpen={activeSheet === 'generate'}
        onClose={() => setActiveSheet(null)}
        onGenerated={handleRecipeGenerated}
        settings={settings}
        onSettingsChange={setSettings}
      />

      <DetailSheet
        isOpen={activeSheet === 'detail'}
        onClose={() => setActiveSheet(null)}
        mealType={detailMealType}
        recipe={todayRecipe}
        onRecipeUpdated={handleRecipeUpdated}
      />

      <HistorySheet
        isOpen={activeSheet === 'history'}
        onClose={() => setActiveSheet(null)}
        onSelectDate={(date) => {
          setActiveSheet(null)
        }}
      />
    </div>
  )
}
