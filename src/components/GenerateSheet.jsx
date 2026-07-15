import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import SettingsForm from './SettingsForm'
import CategoryGroup from './CategoryGroup'
import { getIngredients, getYesterdayRecipe, getRecentRecipes, saveRecipe, saveIngredients, getFavorites } from '../db'
import { callDeepSeek, parseRecipeResponse } from '../api/deepseek'
import { buildGeneratePrompt, buildRecommendPrompt, buildOptimizePrompt } from '../utils/prompts'

export default function GenerateSheet({ isOpen, onClose, onGenerated, settings, onSettingsChange }) {
  const [ingredients, setIngredients] = useState(null)
  const [selectedItems, setSelectedItems] = useState([])
  const [ingredientMode, setIngredientMode] = useState('expand') // 'strict' | 'expand'
  const [generating, setGenerating] = useState(false)
  const [recommending, setRecommending] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const [error, setError] = useState('')
  const [favoritesData, setFavoritesData] = useState([])

  useEffect(() => {
    if (isOpen) {
      getIngredients().then(data => {
        setIngredients(data)
        setSelectedItems([])
        setError('')
        setIngredientMode('expand')
      })
      getFavorites().then(setFavoritesData)
    }
  }, [isOpen])

  const handleToggle = (item) => {
    setSelectedItems(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    )
  }

  const handleAIRecommend = async () => {
    setRecommending(true)
    setError('')
    try {
      const recent = await getRecentRecipes(5)
      const prompt = buildRecommendPrompt({ recentRecipes: recent })
      const response = await callDeepSeek(prompt)
      const recommended = response.split(/[,，、\n]/).map(s => s.trim()).filter(Boolean)
      const allItems = ingredients.categories.flatMap(c => c.items)
      const matched = recommended.filter(r => allItems.some(item => item === r))
      if (matched.length > 0) {
        setSelectedItems(matched)
      } else {
        setError('AI 推荐暂未匹配到食材，请手动选择')
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setRecommending(false)
    }
  }

  const handleOptimizeCategories = async () => {
    setOptimizing(true)
    setError('')
    try {
      const prompt = buildOptimizePrompt({ currentCategories: ingredients.categories })
      const response = await callDeepSeek(prompt)
      const parsed = JSON.parse(response)
      if (parsed.categories) {
        const updated = { categories: parsed.categories }
        setIngredients(updated)
        await saveIngredients(updated)
      }
    } catch (e) {
      setError('优化分类失败，请重试')
    } finally {
      setOptimizing(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    try {
      const yesterday = await getYesterdayRecipe()
      // Build favorites preference summary
      const favNames = [...new Set(favoritesData.map(f => f.dish?.name).filter(Boolean))]
      const favIngredients = [...new Set(favoritesData.flatMap(f => f.dish?.ingredients?.map(i => i.name) || []))]
      const favText = favNames.length > 0
        ? `【用户收藏偏好】用户收藏过的菜品有：${favNames.join('、')}，喜欢的食材有：${favIngredients.join('、')}。请参考这些偏好来设计食谱。如果收藏的菜品与昨天不重复且符合当前设定（人数/口味），可以直接复用。核心约束是不要和昨天食谱重复。`
        : ''
      const prompt = buildGeneratePrompt({
        ingredients: selectedItems,
        yesterdayRecipe: yesterday,
        people: settings.people,
        tasteLunch: settings.tasteLunch || '清淡',
        tasteDinner: settings.tasteDinner || '清淡',
        childFriendly: settings.childFriendly,
        childrenCount: settings.childrenCount || 1,
        ingredientMode,
        favoritesPreference: favText,
      })
      const response = await callDeepSeek(prompt)
      const recipe = await parseRecipeResponse(response)
      const today = new Date().toISOString().split('T')[0]
      const fullRecipe = {
        lunch: recipe.lunch,
        dinner: recipe.dinner,
        settings: { ...settings },
        ingredients: [...selectedItems],
        ingredientMode,
      }
      await saveRecipe(today, fullRecipe)
      onGenerated(fullRecipe)
    } catch (e) {
      setError(e.message)
    } finally {
      setGenerating(false)
    }
  }

  if (!ingredients) {
    return (
      <BottomSheet isOpen={isOpen} onClose={onClose} title="生成食谱">
        <div className="text-center py-8 text-sm" style={{ color: 'var(--c-text-light)' }}>加载中...</div>
      </BottomSheet>
    )
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="生成食谱">
      <div className="space-y-6">
        <SettingsForm settings={settings} onChange={onSettingsChange} />

        <div style={{ borderTop: '1px solid var(--c-border)' }} />

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium" style={{ color: 'var(--c-text)' }}>
              选择食材 <span className="text-xs font-normal" style={{ color: 'var(--c-text-light)' }}>（选填）</span>
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleAIRecommend}
                disabled={recommending}
                className="text-sm px-3 py-2 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                style={{
                  background: 'var(--c-primary-bg)',
                  color: 'var(--c-primary-dark)',
                  border: '1px solid var(--c-primary-light)',
                }}
              >
                {recommending ? '推荐中...' : '🤖 AI 推荐'}
              </button>
              <button
                onClick={handleOptimizeCategories}
                disabled={optimizing}
                className="text-sm px-3 py-2 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                style={{
                  background: 'var(--c-bg)',
                  color: 'var(--c-accent)',
                  border: '1px solid var(--c-border)',
                }}
              >
                {optimizing ? '优化中...' : '优化分类'}
              </button>
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div className="mb-3 p-3 rounded-xl animate-fade-in" style={{ background: 'var(--c-primary-bg)', border: '1px solid var(--c-primary-light)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--c-primary-dark)' }}>已选 {selectedItems.length} 种</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setIngredientMode('expand')}
                    className="text-xs px-2.5 py-1 rounded-full transition-all"
                    style={{
                      background: ingredientMode === 'expand' ? 'var(--c-primary)' : 'var(--c-surface)',
                      color: ingredientMode === 'expand' ? '#fff' : 'var(--c-primary-dark)',
                      border: '1px solid var(--c-primary-light)',
                    }}
                  >
                    可扩展
                  </button>
                  <button
                    onClick={() => setIngredientMode('strict')}
                    className="text-xs px-2.5 py-1 rounded-full transition-all"
                    style={{
                      background: ingredientMode === 'strict' ? 'var(--c-primary)' : 'var(--c-surface)',
                      color: ingredientMode === 'strict' ? '#fff' : 'var(--c-primary-dark)',
                      border: '1px solid var(--c-primary-light)',
                    }}
                  >
                    严格使用
                  </button>
                </div>
              </div>
              <p className="text-xs mb-2" style={{ color: 'var(--c-text-light)' }}>
                {ingredientMode === 'strict' ? '仅用所选食材，不额外添加' : '优先使用所选食材，不够可补充'}
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedItems.map(item => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full"
                    style={{ background: 'var(--c-surface)', color: 'var(--c-primary-dark)', border: '1px solid var(--c-primary-light)' }}
                  >
                    {item}
                    <button onClick={() => handleToggle(item)} className="leading-none text-base" style={{ color: 'var(--c-text-light)' }}>×</button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <CategoryGroup
            categories={ingredients.categories}
            selectedItems={selectedItems}
            onToggle={handleToggle}
          />
        </div>

        {error && (
          <div className="text-sm px-3 py-2 rounded-xl" style={{ background: '#FEF2F2', color: '#DC2626' }}>{error}</div>
        )}

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full text-base font-semibold py-4 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50"
          style={{ background: 'var(--c-primary)', color: '#fff' }}
        >
          {generating ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              AI 生成中...
            </span>
          ) : '✨ 生成食谱'}
        </button>
      </div>
    </BottomSheet>
  )
}
