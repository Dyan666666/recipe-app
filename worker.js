// Cloudflare Worker — API 代理
// 部署后 DeepSeek / Unsplash Key 保存在 Worker 环境变量中，前端不可见

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders })
    }

    // POST /api/chat — DeepSeek API
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      const body = await request.json()
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()
      return new Response(JSON.stringify(data), {
        status: response.status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // POST /api/unsplash — Unsplash Photo Search
    if (url.pathname === '/api/unsplash' && request.method === 'POST') {
      const { query } = await request.json()
      const response = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query + ' food')}&per_page=5&orientation=squarish`,
        {
          headers: { 'Authorization': `Client-ID ${env.UNSPLASH_ACCESS_KEY}` },
        }
      )

      const data = await response.json()
      return new Response(JSON.stringify(data), {
        status: response.status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    return new Response('Not Found', { status: 404 })
  },
}
