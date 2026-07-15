const IS_ONLINE = import.meta.env.PROD

export async function searchFoodImage(query) {
  if (IS_ONLINE) {
    try {
      const res = await fetch('/api/unsplash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      if (!res.ok) return null
      const data = await res.json()
      if (!data.results?.length) return null
      const idx = Math.floor(Math.random() * Math.min(data.results.length, 5))
      return data.results[idx].urls.regular
    } catch { return null }
  }

  const key = import.meta.env.VITE_UNSPLASH_ACCESS_KEY
  if (!key) return null
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query + ' food')}&per_page=5&orientation=squarish`,
      { headers: { 'Authorization': `Client-ID ${key}` } }
    )
    if (!res.ok) return null
    const data = await res.json()
    if (!data.results?.length) return null
    const idx = Math.floor(Math.random() * Math.min(data.results.length, 5))
    return data.results[idx].urls.regular
  } catch { return null }
}
