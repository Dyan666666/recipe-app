import { TASTE_OPTIONS } from '../utils/constants'

export default function SettingsForm({ settings, onChange }) {
  const update = (key, value) => onChange({ ...settings, [key]: value })

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-gray-600 mb-1">人数</label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => update('people', Math.max(1, settings.people - 1))}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-lg"
          >−</button>
          <span className="text-lg font-semibold w-8 text-center">{settings.people}</span>
          <button
            onClick={() => update('people', Math.min(10, settings.people + 1))}
            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-lg"
          >+</button>
          <span className="text-sm text-gray-500 ml-1">人</span>
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1">口味偏好</label>
        <div className="flex flex-wrap gap-2">
          {TASTE_OPTIONS.map(t => (
            <button
              key={t}
              onClick={() => update('taste', t)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                settings.taste === t
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-600 border-gray-300'
              }`}
            >{t}</button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">适合儿童口味</span>
        <button
          onClick={() => update('childFriendly', !settings.childFriendly)}
          className={`w-11 h-6 rounded-full transition-colors relative ${
            settings.childFriendly ? 'bg-orange-500' : 'bg-gray-300'
          }`}
        >
          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            settings.childFriendly ? 'translate-x-5.5' : 'translate-x-0.5'
          }`} style={{ left: 0 }} />
        </button>
      </div>
    </div>
  )
}
