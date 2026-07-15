import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Load .env file manually (no dotenv dependency needed)
try {
  const envFile = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '.env'), 'utf-8')
  for (const line of envFile.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim()
    if (key && !process.env[key]) process.env[key] = val
  }
} catch {} // no .env file is fine

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')
const PORT = 5173
const HOST = '0.0.0.0'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
}

async function proxyDeepSeek(body) {
  const key = process.env.VITE_DEEPSEEK_API_KEY
  if (!key) return { status: 500, data: { error: '请设置 VITE_DEEPSEEK_API_KEY' } }
  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return { status: res.status, data }
}

async function proxyUnsplash(query) {
  const key = process.env.VITE_UNSPLASH_ACCESS_KEY
  if (!key) return { status: 500, data: { error: '请设置 VITE_UNSPLASH_ACCESS_KEY' } }
  const res = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query + ' food')}&per_page=5&orientation=squarish`,
    { headers: { 'Authorization': `Client-ID ${key}` } }
  )
  const data = await res.json()
  return { status: res.status, data }
}

http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  // API proxy routes
  if (req.url === '/api/chat' && req.method === 'POST') {
    const body = await new Promise((r) => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(JSON.parse(d))) })
    const { status, data } = await proxyDeepSeek(body)
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(data))
    return
  }

  if (req.url === '/api/unsplash' && req.method === 'POST') {
    const body = await new Promise((r) => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(JSON.parse(d))) })
    const { status, data } = await proxyUnsplash(body.query)
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(data))
    return
  }

  // Static file serving
  let filePath = path.join(DIST, req.url === '/' ? 'index.html' : req.url)
  const ext = path.extname(filePath)

  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(path.join(DIST, 'index.html'), (err2, data2) => {
        if (err2) { res.writeHead(500); res.end('Server error'); return }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(data2)
      })
      return
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    res.end(data)
  })
}).listen(PORT, HOST, () => {
  console.log(`\n  🍳 食谱应用已启动!`)
  console.log(`  \x1b[36m  电脑: http://localhost:${PORT}\x1b[0m`)
  console.log(`  \x1b[36m  手机: http://192.168.0.105:${PORT}\x1b[0m`)
  console.log(`  \x1b[90m  按 Ctrl+C 停止\x1b[0m\n`)
})
