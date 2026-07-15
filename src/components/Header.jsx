export default function Header({ dateLabel }) {
  return (
    <header className="px-1 pt-5 pb-3 flex items-center gap-3">
      {/* Logo SVG */}
      <div className="shrink-0" style={{ width: 42, height: 42 }}>
        <svg viewBox="0 0 42 42" fill="none">
          {/* Bowl */}
          <path d="M8 22C8 14.5 12 8 21 8s13 6.5 13 14" fill="url(#bowl_grad)" stroke="#C08A5D" strokeWidth="1.5" />
          <rect x="6" y="20" width="30" height="6" rx="3" fill="#F0DFCC" />
          <rect x="7" y="22" width="28" height="4" rx="2" fill="#C08A5D" opacity="0.3" />
          {/* Steam */}
          <path d="M16 6c0-2 1-3 1-3" stroke="#D4A574" strokeWidth="2" strokeLinecap="round" opacity="0.6">
            <animate attributeName="d" values="M16 6c0-2 1-3 1-3;M16 5c0-2 1-4 1-4;M16 6c0-2 1-3 1-3" dur="2s" repeatCount="indefinite" />
          </path>
          <path d="M21 4c0-2 1-3 1-3" stroke="#D4A574" strokeWidth="2" strokeLinecap="round" opacity="0.8">
            <animate attributeName="d" values="M21 4c0-2 1-3 1-3;M21 3c0-2 1-4 1-4;M21 4c0-2 1-3 1-3" dur="2.5s" repeatCount="indefinite" />
          </path>
          <path d="M26 5c0-2 1-3 1-3" stroke="#D4A574" strokeWidth="2" strokeLinecap="round" opacity="0.5">
            <animate attributeName="d" values="M26 5c0-2 1-3 1-3;M26 4c0-2 1-4 1-4;M26 5c0-2 1-3 1-3" dur="1.8s" repeatCount="indefinite" />
          </path>
          {/* Steam "开" */}
          <text x="21" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#C08A5D" opacity="0.9">开</text>
          <defs>
            <linearGradient id="bowl_grad" x1="21" y1="8" x2="21" y2="26">
              <stop stopColor="#FDF8F3" />
              <stop offset="1" stopColor="#F0DFCC" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold" style={{ color: 'var(--c-text)' }}>开饭</h1>
          <span className="text-xs" style={{ color: 'var(--c-text-light)' }}>好好吃饭，用心生活</span>
        </div>
        <p className="text-sm mt-0.5" style={{ color: 'var(--c-text-secondary)' }}>{dateLabel}</p>
      </div>
    </header>
  )
}
