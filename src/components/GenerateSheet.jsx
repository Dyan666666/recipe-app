import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import SettingsForm from './SettingsForm'
import CategoryGroup from './CategoryGroup'
import { getIngredients, getYesterdayRecipe, getRecentRecipes, saveRecipe, saveIngredients } from '../db'
import { callDeepSeek, parseRecipeResponse } from '../api/deepseek'
import { buildGeneratePrompt, buildRecommendPrompt, buildOptimizePrompt } from '../utils/prompts'

export default function GenerateSheet({ isOpen, onClose, onGenerated, settings, onSettingsChange }) {
  const [ingredients, setIngredients] = useState(null)
  const [selectedItems, setSelectedItems] = useState([])
  const [generating, setGenerating] = useState(false)
  const [recommending, setRecommending] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      getIngredients().then(data => {
        setIngredients(data)
        setSelectedItems([])
        setError('')
      })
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
    if (selectedItems.length === 0) {
      setError('请至少选择一种食材')
      return
    }
    setGenerating(true)
    setError('')
    try {
      const yesterday = await getYesterdayRecipe()
      const prompt = buildGeneratePrompt({
        ingredients: selectedItems,
        yesterdayRecipe: yesterday,
        people: settings.people,
        taste: settings.taste,
        childFriendly: settings.childFriendly,
      })
      const response = await callDeepSeek(prompt)
      const recipe = await parseRecipeResponse(response)

      const today = new Date().toISOString().split('T')[0]
      const fullRecipe = {
        lunch: recipe.lunch,
        dinner: recipe.dinner,
        settings: { ...settings },
        ingredients: [...selectedItems],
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
        <div className="text-center py-8 text-gray-400">加载中...</div>
      </BottomSheet>
    )
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="生成食谱">
      <div className="space-y-5">
        {/* Settings */}
        <SettingsForm settings={settings} onChange={onSettingsChange} />

        {/* Divide */}
        <div className="border-t" />

        {/* Ingredients */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-700">选择食材</h3>
            <div className="flex gap-2">
              <button
                onClick={handleAIRecommend}
                disabled={recommending}
                className="text-xs px-2.5 py-1 rounded-full bg-purple-50 text-purple-600 border border-purple-200 active:bg-purple-100 disabled:opacity-50"
              >
                {recommending ? '推荐中...' : '🤖 AI 推荐食材'}
              </button>
              <button
                onClick={handleOptimizeCategories}
                disabled={optimizing}
                className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-200 active:bg-blue-100 disabled:opacity-50"
              >
                {optimizing ? '优化中...' : 'AI 优化分类'}
              </button>
            </div>
          </div>

          {selectedItems.length > 0 && (
            <div className="mb-2 text-xs text-gray-500">
              已选 {selectedItems.length} 种食材：
              <span className="text-orange-600 ml-1">{selectedItems.join('、')}</span>
            </div>
          )}

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {ingredients.categories.map(cat => (
              <CategoryGroup
                key={cat.name}
                category={cat}
                selectedItems={selectedItems}
                onToggle={handleToggle}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</div>
        )}

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full bg-orange-500 text-white text-lg font-semibold py-3 rounded-xl active:bg-orange-600 disabled:opacity-50 transition-colors"
        >
          {generating ? 'AI 生成中...' : '✨ 生成食谱'}
        </button>
      </div>
    </BottomSheet>
  )
}
