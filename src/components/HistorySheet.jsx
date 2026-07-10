import { useState, useEffect } from 'react'
import BottomSheet from './BottomSheet'
import { getRecentRecipes } from '../db'

export default function HistorySheet({ isOpen, onClose }) {
  const [recipes, setRecipes] = useState([])
  const [expandedDate, setExpandedDate] = useState(null)

  useEffect(() => {
    if (isOpen) {
      getRecentRecipes(5).then(setRecipes)
    }
  }, [isOpen])

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="历史记录">
      {recipes.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">暂无历史记录</div>
      ) : (
        <div className="space-y-3">
          {recipes.map(r => {
            const isExpanded = expandedDate === r.date
            return (
              <div key={r.date} className="border border-gray-100 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedDate(isExpanded ? null : r.date)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50"
                >
                  <span className="font-medium text-sm">{r.date}</span>
                  <span className="text-xs text-gray-400">{isExpanded ? '▲' : '▼'}</span>
                </button>

                {isExpanded && (
                  <div className="p-4 space-y-3">
                    {r.lunch && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">🍚 午餐</h4>
                        <div className="flex flex-wrap gap-1">
                          {r.lunch.dishes?.map(d => (
                            <span key={d.name} className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full">{d.name}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {r.dinner && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">🌙 晚餐</h4>
                        <div className="flex flex-wrap gap-1">
                          {r.dinner.dishes?.map(d => (
                            <span key={d.name} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">{d.name}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {r.settings && (
                      <div className="text-xs text-gray-400 flex gap-2">
                        <span>{r.settings.people}人</span>
                        <span>{r.settings.taste}</span>
                        {r.settings.childFriendly && <span>👶 儿童友好</span>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </BottomSheet>
  )
}
