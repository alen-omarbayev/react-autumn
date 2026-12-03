// Returns the viewport coordinates of the caret inside a <textarea>.
// Technique: build an invisible "mirror" div with identical text styles,
// put the text before the caret into it, and measure a marker span.
const PROPS = [
  'boxSizing', 'width', 'height', 'overflowX', 'overflowY',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize', 'lineHeight', 'fontFamily',
  'textAlign', 'textTransform', 'textIndent', 'letterSpacing', 'wordSpacing', 'tabSize',
]

export function caretPoint(textarea) {
  const pos = textarea.selectionEnd ?? textarea.value.length
  const style = getComputedStyle(textarea)
  const mirror = document.createElement('div')
  for (const p of PROPS) mirror.style[p] = style[p]
  Object.assign(mirror.style, {
    position: 'absolute',
    visibility: 'hidden',
    whiteSpace: 'pre-wrap',
    wordWrap: 'break-word',
    top: '0',
    left: '-9999px',
  })
  mirror.textContent = textarea.value.slice(0, pos)
  const marker = document.createElement('span')
  marker.textContent = textarea.value.slice(pos) || '.'
  mirror.appendChild(marker)
  document.body.appendChild(mirror)
  const top = marker.offsetTop + parseFloat(style.borderTopWidth)
  const left = marker.offsetLeft + parseFloat(style.borderLeftWidth)
  document.body.removeChild(mirror)

  const rect = textarea.getBoundingClientRect()
  const x = rect.left + left - textarea.scrollLeft
  const y = rect.top + top - textarea.scrollTop + parseFloat(style.lineHeight || '20') / 2
  return {
    x: Math.min(Math.max(x, rect.left + 8), rect.right - 8),
    y: Math.min(Math.max(y, rect.top + 8), rect.bottom - 8),
  }
}
