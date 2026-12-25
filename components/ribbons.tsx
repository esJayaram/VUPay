'use client'
import { useEffect, useRef } from 'react'
// Draw a single high-DPI still on resize. The card is the only moving hero layer.
export default function Ribbons() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!
    function draw() {
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      ctx.setTransform(canvas.width / 1100, 0, 0, canvas.height / 700, 0, 0)
      ctx.globalCompositeOperation = 'lighter'
      const gradient = ctx.createLinearGradient(0, 530, 1040, 100)
      gradient.addColorStop(0, 'rgba(7,225,191,0)')
      gradient.addColorStop(0.33, '#0ecd9b')
      gradient.addColorStop(0.65, '#23f2d2')
      gradient.addColorStop(1, '#008cc7')
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 87; i++) {
          const v = i / 86
          ctx.beginPath()
          ctx.moveTo(0, 500 + v * 188)
          if (k === 0) ctx.bezierCurveTo(330, 645 - 180 * v, 645, 595 + 220 * v, 1160, 5 + 330 * v)
          else if (k === 1)
            ctx.bezierCurveTo(370, 720 - 120 * v, 700, 590 + 120 * v, 1150, 125 + 100 * v)
          else ctx.bezierCurveTo(320, 480 + 200 * v, 580, 15 + 260 * v, 1190, 255 - 175 * v)
          ctx.globalAlpha = (k === 2 ? 0.08 : 0.25) * (0.25 + 0.75 * Math.pow(Math.sin(v * Math.PI), 4))
          ctx.lineWidth = i % 9 === 0 ? 1.45 : 0.65
          ctx.strokeStyle = gradient
          ctx.stroke()
        }
      for (let i = 1; i <= 112; i++) {
        const u = (Math.sin(i * 61.041) + 1) * 0.5
        const v = (Math.cos(i * 45.26) + 1) * 0.5
        ctx.globalAlpha = 0.1 + (0.6 * (i % 5)) / 5
        ctx.fillStyle = '#60edce'
        ctx.beginPath()
        ctx.arc(90 + u * 1000, 70 + v * 540, i % 15 === 0 ? 1.8 : 0.72, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [])
  return <canvas className="ribbons" aria-hidden ref={ref} />
}
