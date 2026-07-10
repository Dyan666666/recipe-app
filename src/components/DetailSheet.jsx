import { useState } from 'react'
import BottomSheet from './BottomSheet'
import DishCard from './DishCard'
import { callDeepSeek, parseRecipeResponse } from '../api/deepseek'
import { buildSwapPrompt, buildAdjustPrompt } from '../utils/prompts'
import { saveRecipe } from '../db'

export default function DetailSheet({ isOpen, onClose, mealType, recipe, onRecipeUpdated }) {
  const [swapping, setSwapping] = useState(null) // dish name being swapped
  const [adjusting, setAdjusting] = useState(false)
  const [feedback, setFeedback] = useState('')

  if (!isOpen || !recipe || !recipe[mealType]) return null

  const mealData = recipe[mealType]
  const isLunch = mealType === 'lunch'

  const handleSwap = async (dishName) => {
    setSwapping(dishName)
    try {
      const response = await callDeepSeek(buildSwapPrompt({
        dishName,
        mealType: isLunch ? '午餐' : '晚餐',
        ingredients: recipe.ingredients || [],
        taste: recipe.settings?.taste || '清淡',
        childFriendly: recipe.settings?.childFriendly || false,
      }))
      const newDish = await parseRecipeResponse(response)
      const updated = { ...recipe }
      updated[mealType] = { ...updated[mealType] }
      updated[mealType].dishes = updated[mealType].dishes.map(d =>
        d.name === dishName ? newDish : d
      )
      const today = new Date().toISOString().split('T')[0]
      await saveRecipe(today, updated)
      onRecipeUpdated(updated)
    } catch (e) {
      alert('换一换失败，请重试')
    } finally {
      setSwapping(null)
    }
  }

  const handleAdjust = async () => {
    if (!feedback.trim()) return
    setAdjusting(true)
    try {
      const response = await callDeepSeek(buildAdjustPrompt({
        originalRecipe: recipe,
        feedback: feedback.trim(),
        ingredients: recipe.ingredients || [],
        taste: recipe.settings?.taste || '清淡',
        childFriendly: recipe.settings?.childFriendly || false,
      }))
      const newRecipe = await parseRecipeResponse(response)
      const today = new Date().toISOString().split('T')[0]
      const fullRecipe = { ...recipe, lunch: newRecipe.lunch, dinner: newRecipe.dinner }
      await saveRecipe(today, fullRecipe)
      onRecipeUpdated(fullRecipe)
    } catch (e) {
      alert('重新生成失败，请重试')
    } finally {
      setAdjusting(false)
    }
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isLunch ? '午餐详情' : '晚餐详情'}
    >
      <div className="space-y-4">
        {mealData.description && (
          <p className="text-sm text-gray-500">{mealData.description}</p>
        )}

        {mealData.dishes?.map(dish => (
          <div key={dish.name} className="relative">
            <DishCard dish={dish} />
            <button
              onClick={() => handleSwap(dish.name)}
              disabled={swapping === dish.name}
              className="mt-1 w-full text-xs text-gray-400 border border-dashed border-gray-200 py-1.5 rounded-lg active:bg-gray-50 disabled:opacity-50"
            >
              {swapping === dish.name ? '替换中...' : '🔄 换一换'}
            </button>
          </div>
        ))}

        {/* Adjust feedback */}
        <div className="border-t pt-4 mt-2">
          <h4 className="text-sm font-medium text-gray-700 mb-2">不满意？输入调整意见</h4>
          <textarea
            value={feedback}
            onChange={e => setFeedback(e.target.value)}
            placeholder="例如：少辣、多加一个素菜、不要油炸..."
            className="w-full border border-gray-200 rounded-lg p-2.5 text-sm resize-none h-20 focus:outline-none focus:border-orange-300"
          />
          <button
            onClick={handleAdjust}
            disabled={adjusting || !feedback.trim()}
            className="w-full mt-2 bg-gray-800 text-white text-sm font-medium py-2.5 rounded-xl active:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            {adjusting ? '重新生成中...' : '重新生成食谱'}
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
