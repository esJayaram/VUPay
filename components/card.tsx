'use client'
import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import { Nfc, Rotate3D } from 'lucide-react'

export function VCard({
  last4 = '4829',
  physical = false,
  frozen = false,
  name = 'Ananya Rao',
}: {
  last4?: string
  physical?: boolean
  frozen?: boolean
  name?: string
}) {
  const [flipped, set] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const x = useMotionValue(0),
    y = useMotionValue(0)
  const rx = useSpring(x, { stiffness: 150, damping: 19 }),
    ry = useSpring(y, { stiffness: 150, damping: 19 })
  return (
    <div className="cardholder">
      <motion.button
        type="button"
        ref={ref}
        className={'metal ' + (physical ? 'physical ' : '') + (frozen ? 'frozen' : '')}
        aria-pressed={flipped}
        aria-label={flipped ? 'Show front of sample card' : 'Flip sample card to see test details'}
        style={{ rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          if (reduced || e.pointerType === 'touch') return
          const bounds = e.currentTarget.getBoundingClientRect()
          const dx = (e.clientX - bounds.left) / bounds.width,
            dy = (e.clientY - bounds.top) / bounds.height
          y.set(24 * (dx - 0.5))
          x.set(22 * (0.5 - dy))
          ref.current?.style.setProperty('--shine', dx * 100 + '% ' + dy * 100 + '%')
        }}
        onPointerLeave={() => {
          x.set(0)
          y.set(0)
        }}
        onClick={() => set(!flipped)}
      >
        <motion.span
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: reduced ? 0 : 0.62, ease: [0.2, 0.65, 0.25, 1] }}
          className="cardinner"
        >
          <span aria-hidden={flipped} className="face">
            <span className="engrave" />
            <span className="cardlogo">
              <i className="glyph" />
              VUPAY
            </span>
            <span className="debit">{physical ? 'PHYSICAL' : 'VIRTUAL'} DEBIT</span>
            <span className="chip">
              <i />
            </span>
            <Nfc className="tap" strokeWidth={1.65} />
            <span className="numbers">4826 &nbsp; •••• &nbsp; •••• &nbsp; {last4}</span>
            <span className="nameplate">{frozen ? 'CARD FROZEN' : name.slice(0, 16).toUpperCase()}</span>
            <span className="valid">
              VALID
              <br />
              THRU
            </span>
            <span className="expiry">09/30</span>
            <span className="network">
              {physical ? 'VISA' : 'RuPay'}
              {!physical && <i />}
            </span>
          </span>
          <span className="face back" aria-hidden={!flipped}>
            <span className="stripe" />
            <span className="sig">Sample CVV &nbsp; 000</span>
            <span className="testnumber">4826 0000 0000 {last4}</span>
            <span className="backnote">Illustrative card · No payment value</span>
          </span>
        </motion.span>
      </motion.button>
      <button type="button" className="flip" onClick={() => set(!flipped)}>
        <Rotate3D size={16} /> {flipped ? 'Show front' : 'Flip card'}
      </button>
    </div>
  )
}
