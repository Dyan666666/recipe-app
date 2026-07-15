import { TASTE_OPTIONS } from '../utils/constants'

export default function SettingsForm({ settings, onChange }) {
  const update = (key, value) => onChange({ ...settings, [key]: value })

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--c-text-secondary)' }}>用餐人数</label>
        <div className="flex items-center gap-4">
          <button
            onClick={() => update('people', Math.max(1, settings.people - 1))}
            className="w-11 h-11 rounded-full flex items-center justify-center text-lg transition-all active:scale-90"
            style={{ border: '1px solid var(--c-border)', color: 'var(--c-text)' }}
          >−</button>
          <span className="text-xl font-semibold w-8 text-center" style={{ color: 'var(--c-text)' }}>{settings.people}</span>
          <button
            onClick={() => update('people', Math.min(10, settings.people + 1))}
            className="w-11 h-11 rounded-full flex items-center justify-center text-lg transition-all active:scale-90"
            style={{ border: '1px solid var(--c-border)', color: 'var(--c-text)' }}
          >+</button>
          <span className="text-sm" style={{ color: 'var(--c-text-light)' }}>人</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--c-text-secondary)' }}>口味偏好</label>
        <div className="flex flex-wrap gap-2">
          {TASTE_OPTIONS.map(t => (
            <button
              key={t}
              onClick={() => update('taste', t)}
              className="px-4 py-2 rounded-full text-sm transition-all active:scale-95"
              style={{
                background: settings.taste === t ? 'var(--c-primary)' : 'transparent',
                color: settings.taste === t ? '#fff' : 'var(--c-text-secondary)',
                border: `1px solid ${settings.taste === t ? 'var(--c-primary)' : 'var(--c-border)'}`,
              }}
            >{t}</button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between py-1">
        <span className="text-sm" style={{ color: 'var(--c-text)' }}>儿童口味适配</span>
        <button
          onClick={() => update('childFriendly', !settings.childFriendly)}
          className="w-12 h-7 rounded-full transition-all relative"
          style={{ background: settings.childFriendly ? 'var(--c-primary)' : 'var(--c-border)' }}
        >
          <span
            className="absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-all"
            style={{ left: settings.childFriendly ? '22px' : '2px' }}
          />
        </button>
      </div>
    </div>
  )
}
