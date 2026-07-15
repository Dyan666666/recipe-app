import { useEffect } from 'react'

export default function BottomSheet({ isOpen, onClose, title, children }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/30 transition-opacity" onClick={onClose} />
      <div
        className="relative bg-white w-full max-h-[88vh] flex flex-col animate-slide-up"
        style={{ maxWidth: '430px', margin: '0 auto', borderRadius: '20px 20px 0 0' }}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3 shrink-0" style={{ minHeight: '52px' }}>
          <div className="w-9 h-1 rounded-full absolute left-1/2 -translate-x-1/2 top-2" style={{ background: 'var(--c-border)' }} />
          <h2 className="text-base font-semibold flex-1 text-center" style={{ color: 'var(--c-text)' }}>{title}</h2>
          <button onClick={onClose} className="text-xl leading-none p-2 -mr-2" style={{ color: 'var(--c-text-light)' }}>✕</button>
        </div>
        <div className="overflow-y-auto px-5 pb-6 flex-1">
          {children}
        </div>
      </div>
    </div>
  )
}
