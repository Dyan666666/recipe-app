import { useState } from 'react'
import BottomSheet from './BottomSheet'

export default function ShareSheet({ isOpen, onClose, recipe }) {
  const [copied, setCopied] = useState(false)

  const buildShareUrl = () => {
    try {
      const data = btoa(encodeURIComponent(JSON.stringify(recipe)))
      const url = new URL(window.location.href)
      url.hash = `share=${data}`
      return url.toString()
    } catch {
      return ''
    }
  }

  const shareUrl = isOpen && recipe ? buildShareUrl() : ''

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: select text input
      const input = document.querySelector('#share-url-input')
      if (input) {
        input.select()
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  const mealCount = recipe
    ? (recipe.lunch?.dishes?.length || 0) + (recipe.dinner?.dishes?.length || 0)
    : 0

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="分享食谱">
      <div className="space-y-5">
        <div className="text-center py-4 animate-fade-in">
          <div className="text-5xl mb-3">🔗</div>
          <p className="text-sm font-medium" style={{ color: 'var(--c-text)' }}>
            复制链接分享给好友
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--c-text-light)' }}>
            共 {mealCount} 道菜品 · {recipe?.date}
          </p>
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl p-1"
          style={{ background: 'var(--c-bg)', border: '1px solid var(--c-border)' }}
        >
          <input
            id="share-url-input"
            type="text"
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-sm px-3 py-2 outline-none truncate"
            style={{ color: 'var(--c-text-secondary)' }}
            onClick={(e) => e.target.select()}
          />
          <button
            onClick={handleCopy}
            className="shrink-0 text-sm font-medium px-4 py-2.5 rounded-xl transition-all active:scale-95"
            style={{ background: copied ? 'var(--c-accent)' : 'var(--c-primary)', color: '#fff' }}
          >
            {copied ? '✅ 已复制' : '📋 复制'}
          </button>
        </div>

        <div
          className="rounded-2xl p-4 text-sm space-y-2"
          style={{ background: 'var(--c-primary-bg)', border: '1px solid var(--c-primary-light)' }}
        >
          <p className="text-sm font-medium" style={{ color: 'var(--c-primary-dark)' }}>💡 分享说明</p>
          <p className="text-sm" style={{ color: 'var(--c-text-secondary)' }}>
            好友打开链接后可以查看今日食谱的完整内容，包括菜品详情、食材和做法。
          </p>
        </div>
      </div>
    </BottomSheet>
  )
}
