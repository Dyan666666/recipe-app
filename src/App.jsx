import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import MealPlan from './components/MealPlan'
import GenerateSheet from './components/GenerateSheet'
import DetailSheet from './components/DetailSheet'
import HistorySheet from './components/HistorySheet'
import FavoritesSheet from './components/FavoritesSheet'
import ShareSheet from './components/ShareSheet'
import { initDB, getTodayRecipe, getSettings } from './db'

function getDateLabel() {
  const now = new Date()
  const dayNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return `${now.getMonth() + 1}月${now.getDate()}日 ${dayNames[now.getDay()]}`
}

function parseShareHash() {
  try {
    const hash = window.location.hash
    if (!hash.startsWith('#share=')) return null
    const data = hash.slice(7)
    const json = decodeURIComponent(atob(data))
    return JSON.parse(json)
  } catch {
    return null
  }
}

const tabs = [
  { key: 'home', label: '今日食谱', icon: '📋' },
  { key: 'favorites', label: '收藏', icon: '❤️' },
  { key: 'history', label: '历史', icon: '📅' },
]

export default function App() {
  const [todayRecipe, setTodayRecipe] = useState(null)
  const [shareRecipe, setShareRecipe] = useState(null)
  const [settings, setSettings] = useState({ people: 2, tasteLunch: '清淡', tasteDinner: '清淡', childFriendly: false, childrenCount: 1 })
  const [activeSheet, setActiveSheet] = useState(null)
  const [detailMealType, setDetailMealType] = useState('lunch')
  const [activeTab, setActiveTab] = useState('home')
  const [loading, setLoading] = useState(false)
  const [viewingRecipe, setViewingRecipe] = useState(null)

  const isShareMode = shareRecipe !== null

  const loadData = useCallback(async () => {
    // Check for shared recipe in URL hash
    const shared = parseShareHash()
    if (shared) {
      setShareRecipe(shared)
      return
    }
    await initDB()
    const recipe = await getTodayRecipe()
    setTodayRecipe(recipe)
    const savedSettings = await getSettings()
    setSettings(savedSettings)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleRecipeGenerated = useCallback((recipe) => {
    setTodayRecipe(recipe)
    setViewingRecipe(null)
    setActiveSheet(null)
    setActiveTab('home')
  }, [])

  const handleViewDetail = useCallback((mealType) => {
    setViewingRecipe(null)
    setDetailMealType(mealType)
    setActiveSheet('detail')
  }, [])

  const handleRecipeUpdated = useCallback((updatedRecipe) => {
    setTodayRecipe(updatedRecipe)
    setViewingRecipe(null)
    setActiveSheet('detail')
  }, [])

  const handleViewRecipe = useCallback((recipe, mealType) => {
    setViewingRecipe(recipe)
    setDetailMealType(mealType || 'lunch')
    setActiveSheet('detail')
    setActiveTab('home')
  }, [])

  const handleTabClick = (key) => {
    setActiveTab(key)
    if (key === 'favorites') {
      setActiveSheet('favorites')
    } else if (key === 'history') {
      setActiveSheet('history')
    } else {
      setActiveSheet(null)
    }
  }

  const displayRecipe = viewingRecipe || shareRecipe || todayRecipe
  const isReadOnly = viewingRecipe !== null || shareRecipe !== null

  const dateLabel = getDateLabel()

  // Share mode - minimal UI
  if (isShareMode) {
    return (
      <div className="max-w-md mx-auto min-h-screen" style={{ background: 'var(--c-bg)' }}>
        <div className="px-4 pb-8">
          <Header dateLabel={dateLabel} />
          <MealPlan
            recipe={shareRecipe}
            loading={false}
            onViewDetail={(mealType) => {
              setDetailMealType(mealType)
              setActiveSheet('detail')
            }}
            onRefresh={() => {}}
          />
          <DetailSheet
            key={displayRecipe?.date || 'share'}
            isOpen={activeSheet === 'detail'}
            onClose={() => setActiveSheet(null)}
            mealType={detailMealType}
            recipe={displayRecipe}
            onRecipeUpdated={() => {}}
            readOnly
          />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto min-h-screen" style={{ background: 'var(--c-bg)' }}>
      <div className="px-4 pb-24">
        <Header dateLabel={dateLabel} />

        <MealPlan
          recipe={todayRecipe}
          loading={loading}
          onViewDetail={handleViewDetail}
          onRefresh={loadData}
        />

        {todayRecipe && (
          <button
            onClick={() => setActiveSheet('share')}
            className="w-full mt-4 text-base font-medium py-3 rounded-2xl transition-all active:scale-[0.98]"
            style={{
              color: 'var(--c-primary-dark)',
              border: '1px solid var(--c-primary-light)',
              background: 'var(--c-primary-bg)',
            }}
          >
            📤 分享今日食谱
          </button>
        )}

        <button
          onClick={() => setActiveSheet('generate')}
          className="w-full mt-3 text-base font-semibold py-4 rounded-2xl transition-all active:scale-[0.98]"
          style={{ background: 'var(--c-primary)', color: '#fff' }}
        >
          ✨ {todayRecipe ? '重新生成' : '生成今日食谱'}
        </button>
      </div>

      {/* Bottom Navigation */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md px-2 pb-2"
        style={{ zIndex: 50 }}
      >
        <div
          className="flex items-center rounded-2xl px-2 py-1"
          style={{
            background: 'var(--c-surface)',
            boxShadow: '0 -2px 20px var(--c-shadow)',
          }}
        >
          {tabs.map(tab => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => handleTabClick(tab.key)}
                className="flex-1 flex flex-col items-center py-3 rounded-xl transition-all active:scale-95"
                style={{
                  background: isActive ? 'var(--c-primary-bg)' : 'transparent',
                }}
              >
                <span className="text-lg">{tab.icon}</span>
                <span
                  className="text-sm mt-0.5 font-medium"
                  style={{
                    color: isActive ? 'var(--c-primary-dark)' : 'var(--c-text-light)',
                  }}
                >
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom Sheets */}
      <GenerateSheet
        isOpen={activeSheet === 'generate'}
        onClose={() => { setActiveSheet(null); setViewingRecipe(null) }}
        onGenerated={handleRecipeGenerated}
        settings={settings}
        onSettingsChange={setSettings}
      />

      <DetailSheet
        key={displayRecipe?.date || 'detail'}
        isOpen={activeSheet === 'detail'}
        onClose={() => { setActiveSheet(null); setViewingRecipe(null) }}
        mealType={detailMealType}
        recipe={displayRecipe}
        onRecipeUpdated={handleRecipeUpdated}
        readOnly={isReadOnly}
      />

      <HistorySheet
        isOpen={activeSheet === 'history'}
        onClose={() => setActiveSheet(null)}
        onViewRecipe={handleViewRecipe}
      />

      <FavoritesSheet
        isOpen={activeSheet === 'favorites'}
        onClose={() => setActiveSheet(null)}
        onViewRecipe={handleViewRecipe}
      />

      <ShareSheet
        isOpen={activeSheet === 'share'}
        onClose={() => setActiveSheet(null)}
        recipe={todayRecipe}
      />
    </div>
  )
}
