import { useEffect, useRef } from 'react'

export default function BottomSheet({ isOpen, onClose, title, children }) {
  const sheetRef = useRef(null)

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
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        className="relative bg-white rounded-t-2xl w-full max-h-[85vh] flex flex-col animate-slide-up"
        style={{ maxWidth: '430px', margin: '0 auto' }}
      >
        {/* Handle bar */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b shrink-0">
          <div className="flex-1" />
          <div className="w-8 h-1 bg-gray-300 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-2" />
          <h2 className="text-lg font-semibold text-center flex-1">{title}</h2>
          <button onClick={onClose} className="flex-1 text-right text-gray-400 text-xl leading-none">✕</button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 flex-1">
          {children}
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}
