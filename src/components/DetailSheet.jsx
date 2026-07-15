import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import DishCard from './DishCard'
import { callDeepSeek, parseRecipeResponse } from '../api/deepseek'
import { buildSwapPrompt, buildAdjustPrompt } from '../utils/prompts'
import { saveRecipe, addFavorite, removeFavorite, isFavorited } from '../db'

export default function DetailSheet({ isOpen, onClose, mealType, recipe, onRecipeUpdated, readOnly }) {
  const [swapping, setSwapping] = useState(null)
  const [adjusting, setAdjusting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [favIds, setFavIds] = useState({})

  const buildFavId = (dishName) => `${recipe?.date || new Date().toISOString().split('T')[0]}-${mealType}-${dishName}`

  const checkFavorites = async () => {
    if (!recipe || !mealType || !recipe[mealType]) return
    const mealData = recipe[mealType]
    const ids = {}
    for (const d of mealData.dishes || []) {
      ids[d.name] = await isFavorited(buildFavId(d.name))
    }
    setFavIds(ids)
  }

  useEffect(() => { if (isOpen) checkFavorites() }, [isOpen])

  if (!isOpen || !recipe || !recipe[mealType]) return null

  const mealData = recipe[mealType]
  const isLunch = mealType === 'lunch'

  const handleToggleFavorite = async (dishName) => {
    const id = buildFavId(dishName)
    if (favIds[dishName]) {
      await removeFavorite(id)
      setFavIds(prev => ({ ...prev, [dishName]: false }))
    } else {
      const dish = mealData.dishes.find(d => d.name === dishName)
      await addFavorite({
        id,
        date: recipe.date || new Date().toISOString().split('T')[0],
        mealType,
        dish,
      })
      setFavIds(prev => ({ ...prev, [dishName]: true }))
    }
  }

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
      if (!newRecipe.lunch?.dishes?.length && !newRecipe.dinner?.dishes?.length) {
        throw new Error('AI 返回数据不完整')
      }
      const today = new Date().toISOString().split('T')[0]
      const fullRecipe = { ...recipe, lunch: newRecipe.lunch || recipe.lunch, dinner: newRecipe.dinner || recipe.dinner }
      await saveRecipe(today, fullRecipe)
      onRecipeUpdated(fullRecipe)
    } catch (e) {
      alert('重新生成失败，请重试')
    } finally {
      setAdjusting(false)
    }
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={isLunch ? '🥗 午餐' : '🌙 晚餐'}>
      <div className="space-y-5">
        {mealData.description && (
          <div className="text-sm px-4 py-3 rounded-xl" style={{ background: 'var(--c-primary-bg)', color: 'var(--c-primary-dark)' }}>
            {mealData.description}
          </div>
        )}

        {/* Dish list with clear boundaries */}
        {mealData.dishes?.map((dish, i) => (
          <div key={dish.name}>
            {/* Dish card */}
            <DishCard
              dish={dish}
              isFavorited={favIds[dish.name]}
              onToggleFavorite={() => handleToggleFavorite(dish.name)}
              hideActions={readOnly}
            />

            {/* Swap button */}
            {!readOnly && (
              <button
                onClick={() => handleSwap(dish.name)}
                disabled={swapping === dish.name}
                className="w-full mt-2.5 text-sm font-medium py-3 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50"
                style={{
                  color: 'var(--c-primary-dark)',
                  border: '1.5px dashed var(--c-primary-light)',
                  background: 'var(--c-primary-bg)',
                }}
              >
                {swapping === dish.name ? '🔄 替换中...' : '🔄 换一道菜'}
              </button>
            )}

            {/* Separator between dishes */}
            {i < mealData.dishes.length - 1 && (
              <div className="my-1" style={{ borderTop: '1px solid var(--c-border)' }} />
            )}
          </div>
        ))}

        {/* Adjust section */}
        {!readOnly && (
          <div className="pt-4" style={{ borderTop: '2px solid var(--c-border)' }}>
            <h4 className="text-sm font-medium mb-2" style={{ color: 'var(--c-text-secondary)' }}>不满意？输入调整意见，重新生成</h4>
            <textarea
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              placeholder="例如：少辣、多加一个素菜、不要油炸..."
              className="w-full rounded-xl p-3 text-sm resize-none h-24 outline-none transition-all"
              style={{
                border: '1px solid var(--c-border)',
                color: 'var(--c-text)',
                background: 'var(--c-surface)',
              }}
            />
            <button
              onClick={handleAdjust}
              disabled={adjusting || !feedback.trim()}
              className="w-full mt-2.5 text-base font-medium py-3.5 rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50"
              style={{ background: 'var(--c-accent)', color: '#fff' }}
            >
              {adjusting ? '🔄 重新生成中...' : '🔄 重新生成食谱'}
            </button>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}
