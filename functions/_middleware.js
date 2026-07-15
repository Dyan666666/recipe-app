// 访问权限中间件
// 校验 URL 中的 invite token，无效则返回 sorry 页面
// 环境变量 VALID_TOKENS：逗号分隔的有效 token 列表

export async function onRequest(context) {
  const { request, env, next } = context
  const url = new URL(request.url)
  const path = url.pathname

  // API 路由 → 交由 Functions 处理
  if (path.startsWith('/api/')) return await next()

  // 静态资源 → 直接从 ASSETS 读取（不用 next，避免意外重定向）
  if (path.startsWith('/assets/')) {
    return env.ASSETS.fetch(request)
  }

  // 校验 invite token
  if (path.startsWith('/invite/')) {
    const token = path.replace('/invite/', '').replace(/\/+$/, '')
    const validTokens = (env.VALID_TOKENS || '')
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    if (validTokens.includes(token)) {
      // 有效 → 返回 SPA
      return env.ASSETS.fetch(new URL('/index.html', request.url))
    }
    // 无效 token → sorry
    return env.ASSETS.fetch(new URL('/sorry.html', request.url))
  }

  // sorry 页面
  if (path === '/sorry') {
    return env.ASSETS.fetch(new URL('/sorry.html', request.url))
  }

  // 其他所有路径（含 /）→ sorry
  return env.ASSETS.fetch(new URL('/sorry.html', request.url))
}
