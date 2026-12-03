// DOM elements other components need to know about (e.g. where letters fly to).
export const anchors = {
  mouth: null,
}

export function mouthPoint() {
  const el = anchors.mouth
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (!r.width && !r.height && !r.top && !r.left) return null
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
