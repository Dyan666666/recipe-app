export default function Header({ dateLabel }) {
  return (
    <header className="sticky top-0 bg-gray-50 z-10 pt-4 pb-2">
      <h1 className="text-2xl font-bold text-gray-900">今日食谱</h1>
      <p className="text-sm text-gray-500 mt-1">{dateLabel}</p>
    </header>
  )
}
