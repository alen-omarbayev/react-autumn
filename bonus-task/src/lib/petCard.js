import { FORMS, paletteFor, stageInfo } from './constants'
import { shortDuration } from './time'

// Builds a shareable PNG card of the pet on a <canvas>.

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function rounded(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

export async function renderPetCard(svgEl, pet) {
  await document.fonts?.ready
  const W = 720
  const H = 960
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const pal = paletteFor(pet.stage, pet.form)
  const ink = pal.ink

  // background
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#fff6ec')
  bg.addColorStop(1, pal.glow)
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)

  // playful dots
  const dotColors = [pal.accent, pal.body, pal.cheek, pal.accent2]
  for (let i = 0; i < 26; i++) {
    g.globalAlpha = 0.35
    g.fillStyle = dotColors[i % dotColors.length]
    g.beginPath()
    g.arc((i * 137) % W, (i * 241) % H, 6 + (i % 4) * 5, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1

  // card
  g.save()
  g.shadowColor = 'rgba(120, 70, 90, 0.18)'
  g.shadowBlur = 40
  g.shadowOffsetY = 16
  g.fillStyle = '#fffdf9'
  rounded(g, 48, 48, W - 96, H - 96, 44)
  g.fill()
  g.restore()

  // header
  g.fillStyle = ink
  g.textAlign = 'center'
  g.font = '700 26px Fredoka, Nunito, sans-serif'
  g.globalAlpha = 0.55
  g.fillText('TABBY  ·  FOCUS PET', W / 2, 108)
  g.globalAlpha = 1

  // portrait
  g.fillStyle = pal.glow
  g.beginPath()
  g.arc(W / 2, 330, 190, 0, Math.PI * 2)
  g.fill()
  const svg = new XMLSerializer().serializeToString(svgEl)
  const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
  g.drawImage(img, W / 2 - 200, 130, 400, 400)

  // name + form
  g.fillStyle = ink
  g.font = '700 68px Fredoka, Nunito, sans-serif'
  g.fillText(pet.name, W / 2, 600)
  const form = pet.stage === 'adult' && pet.form ? `${FORMS[pet.form].emoji} ${FORMS[pet.form].label}` : stageInfo(pet.stage).label
  g.font = '600 30px Nunito, sans-serif'
  g.globalAlpha = 0.7
  g.fillText(form, W / 2, 646)
  g.globalAlpha = 1

  // stat chips
  const chips = [
    ['Age', shortDuration((Date.now() - pet.born) / 1000)],
    ['Focus', `${(pet.life.focusSeconds / 3600).toFixed(1)} h`],
    ['Words fed', String(pet.life.words)],
    ['XP', String(Math.floor(pet.xp))],
  ]
  const cw = 136
  const gap = 16
  const startX = (W - (cw * 4 + gap * 3)) / 2
  chips.forEach(([label, value], i) => {
    const x = startX + i * (cw + gap)
    g.fillStyle = i % 2 ? pal.belly : pal.glow
    rounded(g, x, 690, cw, 116, 26)
    g.fill()
    g.fillStyle = ink
    g.font = '700 34px Fredoka, Nunito, sans-serif'
    g.fillText(value, x + cw / 2, 746)
    g.font = '700 18px Nunito, sans-serif'
    g.globalAlpha = 0.6
    g.fillText(label.toUpperCase(), x + cw / 2, 780)
    g.globalAlpha = 1
  })

  g.font = '500 30px Caveat, cursive'
  g.fillStyle = ink
  g.globalAlpha = 0.65
  g.fillText('raised one focused minute at a time ♡', W / 2, 868)
  g.globalAlpha = 1

  return c.toDataURL('image/png')
}
