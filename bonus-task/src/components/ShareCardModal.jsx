import { useEffect, useRef, useState } from 'react'
import { renderPetCard } from '../lib/petCard'
import { usePetStore } from '../store/usePetStore'
import { useUiStore } from '../store/useUiStore'
import Modal from './Modal'
import PetSvg from './Pet/PetSvg'

/** Generates a downloadable PNG card with the pet's portrait and stats. */
export default function ShareCardModal() {
  const open = useUiStore((s) => s.shareOpen)
  const setOpen = useUiStore((s) => s.setShareOpen)
  const pet = usePetStore((s) => s.pet)
  const svgRef = useRef(null)
  const [url, setUrl] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!open || !pet) return
    let cancelled = false
    setUrl(null)
    setError(false)
    // wait one frame so the hidden portrait SVG is mounted
    const id = requestAnimationFrame(() => {
      renderPetCard(svgRef.current, usePetStore.getState().pet)
        .then((u) => !cancelled && setUrl(u))
        .catch(() => !cancelled && setError(true))
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(id)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <Modal open={open && !!pet} onClose={close} className="share-modal" labelledBy="share-title">
      {pet && (
        <>
          <h2 id="share-title">{pet.name}’s card</h2>
          <div className="share-hidden" aria-hidden>
            <PetSvg svgRef={svgRef} stage={pet.stage} form={pet.form} expression="happy" size={400} />
          </div>
          <div className="share-preview">
            {url ? <img src={url} alt={`Pet card for ${pet.name}`} /> : <div className="share-loading">{error ? 'Could not draw the card 😿' : 'Drawing…'}</div>}
          </div>
          <div className="share-actions">
            <a className={`btn btn-primary ${url ? '' : 'is-disabled'}`} href={url ?? undefined} download={`${pet.name.toLowerCase().replace(/\s+/g, '-')}-tabby-card.png`}>
              ⬇︎ Download PNG
            </a>
            <button className="btn btn-ghost" onClick={close}>
              Close
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
