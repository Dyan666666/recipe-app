const API_URL = 'https://api.unsplash.com/search/photos'

function getAccessKey() {
  return import.meta.env.VITE_UNSPLASH_ACCESS_KEY || ''
}

export async function searchFoodImage(query) {
  const key = getAccessKey()
  if (!key) return null

  try {
    const response = await fetch(`${API_URL}?query=${encodeURIComponent(query + ' food')}&per_page=5&orientation=squarish`, {
      headers: {
        'Authorization': `Client-ID ${key}`,
      },
    })

    if (!response.ok) return null

    const data = await response.json()
    if (data.results && data.results.length > 0) {
      const randomIndex = Math.floor(Math.random() * Math.min(data.results.length, 5))
      return data.results[randomIndex].urls.regular
    }
    return null
  } catch {
    return null
  }
}
