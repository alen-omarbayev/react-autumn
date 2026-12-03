import { useUiStore } from '../store/useUiStore'

// Document Picture-in-Picture: an always-on-top window that can hold any HTML.
// Supported in Chromium browsers (Chrome / Edge 116+). Not in Firefox / Safari.
export const pipSupported = typeof window !== 'undefined' && 'documentPictureInPicture' in window

const presence = () => window.dispatchEvent(new Event('tabby-presence'))

function copyStyles(target) {
  for (const node of document.head.querySelectorAll('style, link[rel="stylesheet"], link[rel="preconnect"]')) {
    if (node.tagName === 'LINK') {
      const link = target.createElement('link')
      link.rel = node.rel
      link.href = node.href // absolute URL — the PiP document is about:blank
      if (node.crossOrigin != null) link.crossOrigin = node.crossOrigin
      target.head.appendChild(link)
    } else {
      target.head.appendChild(node.cloneNode(true))
    }
  }
}

export async function togglePip() {
  if (!pipSupported) return
  const ui = useUiStore.getState()
  if (ui.pip) {
    ui.pip.win.close()
    return
  }

  const win = await window.documentPictureInPicture.requestWindow({ width: 300, height: 400 })
  copyStyles(win.document)
  win.document.title = 'Tabby'
  win.document.documentElement.dataset.theme = document.documentElement.dataset.theme
  win.document.body.classList.add('pip-body')
  const root = win.document.createElement('div')
  root.className = 'pip-root'
  win.document.body.appendChild(root)

  win.addEventListener('focus', () => {
    useUiStore.getState().setPipFocused(true)
    presence()
  })
  win.addEventListener('blur', () => {
    useUiStore.getState().setPipFocused(false)
    setTimeout(presence, 200)
  })
  win.addEventListener('pagehide', () => {
    useUiStore.getState().setPip(null)
    useUiStore.getState().setPipFocused(false)
    presence()
  })

  useUiStore.getState().setPip({ win, root })
}
