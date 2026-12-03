// Draws the pet's face on a <canvas> and uses it as the tab's favicon.
const cache = new Map()

export function drawFace({ level = 'happy', body = '#ffc8dd', cheek = '#ff7fa3', ink = '#4a3446', blink = false }) {
  const key = `${level}|${body}|${blink}`
  if (cache.has(key)) return cache.get(key)

  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  g.lineCap = 'round'
  g.lineJoin = 'round'

  // ears
  g.fillStyle = body
  g.strokeStyle = ink
  g.lineWidth = 3
  for (const x of [14, 50]) {
    g.beginPath()
    g.arc(x, 14, 8, 0, Math.PI * 2)
    g.fill()
    g.stroke()
  }
  // head
  g.beginPath()
  g.arc(32, 35, 26, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // cheeks
  if (level === 'happy' || level === 'crying') {
    g.fillStyle = cheek
    g.globalAlpha = 0.6
    for (const x of [15, 49]) {
      g.beginPath()
      g.ellipse(x, 41, 5, 3, 0, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }

  // eyes
  g.strokeStyle = ink
  g.fillStyle = ink
  g.lineWidth = 3.5
  for (const x of [22, 42]) {
    g.beginPath()
    if (blink || level === 'crying') {
      g.moveTo(x - 5, 31)
      g.quadraticCurveTo(x, level === 'crying' ? 28 : 35, x + 5, 31)
      g.stroke()
    } else if (level === 'happy') {
      g.moveTo(x - 5, 33)
      g.quadraticCurveTo(x, 25, x + 5, 33)
      g.stroke()
    } else {
      g.arc(x, 31, level === 'sad' ? 3.2 : 4, 0, Math.PI * 2)
      g.fill()
    }
  }
  // sad brows
  if (level === 'sad' || level === 'crying') {
    g.lineWidth = 2.5
    g.beginPath()
    g.moveTo(16, 24)
    g.lineTo(26, 21)
    g.moveTo(48, 24)
    g.lineTo(38, 21)
    g.stroke()
  }

  // mouth
  g.lineWidth = 3
  g.beginPath()
  if (level === 'happy') {
    g.moveTo(25, 42)
    g.quadraticCurveTo(32, 50, 39, 42)
    g.stroke()
  } else if (level === 'neutral') {
    g.moveTo(26, 45)
    g.lineTo(38, 45)
    g.stroke()
  } else if (level === 'sad') {
    g.moveTo(25, 48)
    g.quadraticCurveTo(32, 41, 39, 48)
    g.stroke()
  } else {
    g.ellipse(32, 47, 6, 5, 0, 0, Math.PI * 2)
    g.fill()
  }

  // tears
  if (level === 'crying') {
    g.fillStyle = '#6ec3ff'
    for (const x of [18, 46]) {
      g.beginPath()
      g.moveTo(x, 34)
      g.quadraticCurveTo(x + 5, 44, x, 46)
      g.quadraticCurveTo(x - 5, 44, x, 34)
      g.fill()
    }
  }

  const url = c.toDataURL('image/png')
  cache.set(key, url)
  return url
}

export function setFavicon(url) {
  let link = document.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.type = 'image/png'
  if (link.href !== url) link.href = url
}
