const API_URL = 'https://api.deepseek.com/v1/chat/completions'

function getApiKey() {
  const key = import.meta.env.VITE_DEEPSEEK_API_KEY
  if (!key) {
    throw new Error('请在 .env 文件中设置 VITE_DEEPSEEK_API_KEY')
  }
  return key
}

export async function callDeepSeek(prompt) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '你是一个专业的食谱规划师。始终用中文回复。严格按照要求的格式返回数据。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 4096,
    }),
  })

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
