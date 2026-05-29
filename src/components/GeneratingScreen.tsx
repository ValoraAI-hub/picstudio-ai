'use client'

import { useEffect, useState } from 'react'

const STEPS = [
  { label: 'Laster opp bilde…', duration: 1200 },
  { label: 'Renser bildet…', duration: 2000 },
  { label: 'Setter scenen…', duration: 2500 },
  { label: 'Skriver annonsen…', duration: 2000 },
]

export default function GeneratingScreen() {
  const [stepIndex, setStepIndex] = useState(0)
  const [dots, setDots] = useState('')

  useEffect(() => {
    let elapsed = 0
    const timers: ReturnType<typeof setTimeout>[] = []
    let step = 0

    const advance = () => {
      if (step < STEPS.length - 1) {
        elapsed += STEPS[step].duration
        step++
        timers.push(setTimeout(() => {
          setStepIndex(step)
          advance()
        }, elapsed))
      }
    }
    advance()
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.')
    }, 400)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-40">
      {/* Spinner */}
      <div className="w-16 h-16 rounded-full border-4 border-gray-100 border-t-black animate-spin mb-8" />

      {/* Steps */}
      <div className="flex flex-col items-center gap-2">
        {STEPS.map((step, i) => (
          <div
            key={i}
            className={`text-sm font-medium transition-all duration-500
              ${i === stepIndex ? 'text-black scale-105' : i < stepIndex ? 'text-gray-300 line-through' : 'text-gray-200'}
            `}
          >
            {i === stepIndex ? `${step.label}${dots}` : step.label}
          </div>
        ))}
      </div>

      <p className="mt-8 text-xs text-gray-400">Tar vanligvis under 10 sekunder</p>
    </div>
  )
}
