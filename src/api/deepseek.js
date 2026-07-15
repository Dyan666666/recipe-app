// 线上部署 → 用 Pages Functions 代理 (同域名 /api/*)
// 本地开发 → 直接调 DeepSeek API
const IS_ONLINE = import.meta.env.PROD

export async function callDeepSeek(prompt) {
  const url = IS_ONLINE
    ? '/api/chat'
    : 'https://api.deepseek.com/v1/chat/completions'

  const body = {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: '你是一个专业的食谱规划师。始终用中文回复。严格按照要求的格式返回数据。' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.8,
    max_tokens: 4096,
  }

  const headers = { 'Content-Type': 'application/json' }
  if (!IS_ONLINE) {
    const key = import.meta.env.VITE_DEEPSEEK_API_KEY
    if (!key) throw new Error('请在 .env 文件中设置 VITE_DEEPSEEK_API_KEY')
    headers['Authorization'] = `Bearer ${key}`
  }

  const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`DeepSeek API 错误: ${response.status} ${error}`)
  }
  const data = await response.json()
  return data.choices[0].message.content
}

export async function parseRecipeResponse(text) {
  try {
    return JSON.parse(text)
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0])
      } catch {
        throw new Error('无法解析 AI 返回的食谱数据，请重试')
      }
    }
    throw new Error('无法解析 AI 返回的食谱数据，请重试')
  }
}
