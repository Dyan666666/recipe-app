// 访问权限中间件
// 校验 URL 中的 invite token，无效则跳转到 /sorry
// 环境变量 VALID_TOKENS：逗号分隔的有效 token 列表
// 如: abc123,def456,ghi789

export async function onRequest(context) {
  const { request, env, next } = context
  const url = new URL(request.url)
  const path = url.pathname

  // 静态资源放行（JS/CSS/图片/字体等）
  if (path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|webp|woff2?|ttf|eot)$/)) {
    return await next()
  }

  // API 放行
  if (path.startsWith('/api/')) return await next()

  // /sorry 页面放行
  if (path === '/sorry') return await next()

  // 校验 invite token
  if (path.startsWith('/invite/')) {
    const token = path.replace('/invite/', '').replace(/\/+$/, '')
    const validTokens = (env.VALID_TOKENS || '')
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    if (validTokens.includes(token)) {
      // 有效 → 返回 SPA（index.html）
      const assetUrl = new URL('/index.html', request.url)
      return env.ASSETS.fetch(assetUrl)
    }
  }

  // 无效或直接访问 / → 跳转到 sorry
  return Response.redirect(new URL('/sorry', request.url), 302)
}
