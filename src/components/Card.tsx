import { useState } from 'react'

interface CardProps {
  front: React.ReactNode
  back: React.ReactNode
  flipped?: boolean
  onFlip?: (flipped: boolean) => void
  label?: string
  disabled?: boolean
}

export default function Card({ front, back, flipped, onFlip, label, disabled }: CardProps) {
  const [internal, setInternal] = useState(false)
  const isFlipped = flipped ?? internal

  const flip = () => {
    if (disabled) return
    const next = !isFlipped
    if (flipped === undefined) setInternal(next)
    onFlip?.(next)
  }

  return (
    <button
      type="button"
      className={`card3d ${isFlipped ? 'is-flipped' : ''}`}
      onClick={flip}
      disabled={disabled}
      aria-pressed={isFlipped}
      aria-label={label ?? (isFlipped ? 'Card, showing back' : 'Card, showing front')}
    >
      <span className="card3d-inner">
        <span className="card3d-face card3d-front">{front}</span>
        <span className="card3d-face card3d-back">{back}</span>
      </span>
    </button>
  )
}
