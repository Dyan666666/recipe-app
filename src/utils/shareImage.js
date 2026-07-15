export function drawShareImage(canvas, recipe) {
  const date = recipe?.date || new Date().toISOString().split('T')[0]
  const W = 600
  const ctx = canvas.getContext('2d')
  const FONT = 'Arial, sans-serif'

  // Colors
  const BG = '#FDF8F3'
  const WHITE = '#FFFFFF'
  const PRIMARY = '#D4A574'
  const PRIMARY_DARK = '#C08A5D'
  const ACCENT = '#8C7853'
  const TEXT = '#2C2C2C'
  const TEXT2 = '#8C8C8C'
  const TEXT3 = '#BFB8B0'

  // Collect dishes to calc height
  const meals = []
  let h = 120 // top padding + header
  for (const type of ['lunch', 'dinner']) {
    const m = recipe?.[type]
    if (!m?.dishes?.length) continue
    const dishes = m.dishes.map(d => ({
      name: d.name,
      ings: d.ingredients?.map(i => `${i.name}${i.amount || ''}`).join('、') || '',
    }))
    meals.push({ label: type === 'lunch' ? '午餐' : '晚餐', desc: m.description, dishes })
    h += 70 // meal title + padding
    for (const d of dishes) {
      h += 38 // dish name row
      if (d.ings) h += 32 // ingredients row
    }
    h += 20
  }
  h += 120 // footer

  canvas.width = W
  canvas.height = h

  // Background
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, W, h)

  // White card area
  ctx.fillStyle = WHITE
  ctx.fillRect(20, 20, W - 40, h - 60)

  let y = 56

  // ── HEADER ──
  // Logo circle
  ctx.fillStyle = PRIMARY_DARK
  ctx.beginPath()
  ctx.arc(65, y, 26, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = WHITE
  ctx.font = `bold 22px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText('开', 65, y + 8)

  ctx.textAlign = 'left'
  ctx.fillStyle = TEXT
  ctx.font = `bold 32px ${FONT}`
  ctx.fillText('开饭', 102, y + 8)

  ctx.fillStyle = TEXT2
  ctx.font = `18px ${FONT}`
  ctx.fillText(date, 102, y + 34)

  y += 78

  // Divider line
  ctx.strokeStyle = '#F0DFCC'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(44, y)
  ctx.lineTo(W - 44, y)
  ctx.stroke()

  y += 36

  // ── MEALS ──
  for (const meal of meals) {
    // Meal label
    ctx.fillStyle = PRIMARY_DARK
    ctx.font = `bold 24px ${FONT}`
    ctx.textAlign = 'left'
    ctx.fillText(`🥗 ${meal.label}`, 44, y)
    y += 36

    // Description
    if (meal.desc) {
      ctx.fillStyle = TEXT2
      ctx.font = `16px ${FONT}`
      const desc = meal.desc.length > 45 ? meal.desc.slice(0, 45) + '...' : meal.desc
      ctx.fillText(desc, 48, y)
      y += 28
    }

    for (const d of meal.dishes) {
      // Dish background strip
      ctx.fillStyle = '#FBF3EC'
      ctx.fillRect(40, y - 4, W - 80, d.ings ? 64 : 32)

      ctx.fillStyle = TEXT
      ctx.font = `bold 20px ${FONT}`
      ctx.fillText(`• ${d.name}`, 54, y + 16)

      if (d.ings) {
        ctx.fillStyle = TEXT2
        ctx.font = `16px ${FONT}`
        ctx.fillText(d.ings, 54, y + 46)
        y += 66
      } else {
        y += 36
      }
    }
    y += 16
  }

  // ── FOOTER ──
  y += 30
  ctx.fillStyle = TEXT3
  ctx.font = `16px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText('由「开饭」AI 智能生成', W / 2, y)

  y += 30
  ctx.font = `14px ${FONT}`
  ctx.fillStyle = TEXT3
  ctx.fillText('好好吃饭，用心生活', W / 2, y)
}
