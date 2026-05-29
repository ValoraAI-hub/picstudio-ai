'use client'

import { useEffect, useRef } from 'react'

export default function WatermarkedImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      ctx.drawImage(img, 0, 0)

      // Diagonal watermark
      ctx.save()
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate(-Math.PI / 6)
      ctx.font = `bold ${Math.max(28, canvas.width / 12)}px system-ui, sans-serif`
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const lines = ['PicStudio AI', 'picstudio.ai']
      const lineH = Math.max(40, canvas.width / 9)
      lines.forEach((line, i) => {
        ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lineH)
      })
      ctx.restore()
    }
    img.src = src
  }, [src])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-label={alt}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    />
  )
}
