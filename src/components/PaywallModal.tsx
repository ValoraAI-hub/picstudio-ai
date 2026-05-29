'use client'

import { useState } from 'react'
import { X, Lock } from 'lucide-react'

export default function PaywallModal({
  jobId,
  onClose,
}: {
  jobId: string
  onClose: () => void
}) {
  const [email, setEmail] = useState('')
  const [plan, setPlan] = useState<'week' | 'month'>('week')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCheckout = async () => {
    if (!email.includes('@')) {
      setError('Skriv inn en gyldig e-postadresse')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, plan, jobId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Betaling feilet')
      window.location.href = data.url
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Noe gikk galt')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-black" />
            <h2 className="text-lg font-bold text-black">Lås opp rene bilder + annonsen din</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-black transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 flex flex-col gap-4 mt-2">
          {/* Plan toggle */}
          <div className="flex flex-col gap-3">
            <PlanOption
              selected={plan === 'week'}
              onSelect={() => setPlan('week')}
              title="Ukespass"
              price="49 kr"
              note="Last ned alt i 7 dager. Ingen automatisk fornyelse."
              badge="Enkelt kjøp"
            />
            <PlanOption
              selected={plan === 'month'}
              onSelect={() => setPlan('month')}
              title="Månedlig"
              price="149 kr/mnd"
              note="For deg som selger jevnlig."
              badge="Abonnement"
            />
          </div>

          {/* Renewal transparency */}
          <p className="text-xs text-gray-400 leading-relaxed">
            {plan === 'week'
              ? 'Ukespasset er et engangskjøp — ingen automatisk fornyelse, ingen overraskelser.'
              : 'Månedlig abonnement. Fornyes automatisk hver måned. Si opp når som helst, umiddelbart.'}
          </p>

          {/* Email */}
          <div>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="E-postadresse for kvittering"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black transition placeholder:text-gray-400"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {/* CTA */}
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="w-full bg-black text-white rounded-xl py-4 font-semibold text-base hover:bg-gray-900 transition disabled:opacity-60"
          >
            {loading
              ? 'Videresender…'
              : plan === 'week'
              ? 'Betal 49 kr — Last ned alt'
              : 'Start abonnement — 149 kr/mnd'}
          </button>

          <p className="text-center text-xs text-gray-400">
            Sikker betaling via Stripe
          </p>
        </div>
      </div>
    </div>
  )
}

function PlanOption({
  selected,
  onSelect,
  title,
  price,
  note,
  badge,
}: {
  selected: boolean
  onSelect: () => void
  title: string
  price: string
  note: string
  badge: string
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-xl border-2 px-4 py-3 transition
        ${selected ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-black">{title}</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{badge}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{note}</p>
        </div>
        <span className="font-bold text-black text-sm whitespace-nowrap ml-3">{price}</span>
      </div>
    </button>
  )
}
