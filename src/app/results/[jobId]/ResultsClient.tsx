'use client'

import { useState } from 'react'
import { Download, Copy, Check } from 'lucide-react'
import WatermarkedImage from '@/components/WatermarkedImage'
import PaywallModal from '@/components/PaywallModal'
import type { Job } from '@/lib/supabase'

export default function ResultsClient({ job }: { job: Job }) {
  const [showPaywall, setShowPaywall] = useState(false)
  const [copiedTitle, setCopiedTitle] = useState(false)
  const [copiedDesc, setCopiedDesc] = useState(false)
  const [copiedAll, setCopiedAll] = useState(false)
  const isUnlocked = !!job.entitlement_id

  const listing = job.listing_json

  const gateAction = (fn: () => void) => {
    if (isUnlocked) {
      fn()
    } else {
      setShowPaywall(true)
    }
  }

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    await navigator.clipboard.writeText(text)
    setter(true)
    setTimeout(() => setter(false), 2000)
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <a href="/" className="font-bold text-lg tracking-tight">PicStudio AI</a>
        <span className="text-sm text-gray-400">Resultater</span>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 flex flex-col gap-10">

        {/* Image variants */}
        <section>
          <h2 className="text-xl font-bold text-black mb-4">Dine bilder</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {job.variant_urls.map((url, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm group">
                {isUnlocked ? (
                  <img src={url} alt={`Variant ${i + 1}`} className="w-full object-cover" />
                ) : (
                  <WatermarkedImage src={url} alt={`Variant ${i + 1}`} />
                )}
                <button
                  onClick={() => gateAction(async () => {
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `picstudio-variant-${i + 1}.jpg`
                    a.click()
                  })}
                  className="absolute bottom-2 right-2 bg-white/90 rounded-full p-2 shadow opacity-0 group-hover:opacity-100 transition"
                  title="Last ned"
                >
                  <Download className="w-4 h-4 text-black" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => gateAction(() => {
                job.variant_urls.forEach((url, i) => {
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `picstudio-variant-${i + 1}.jpg`
                  a.click()
                })
              })}
              className="flex items-center gap-2 bg-black text-white rounded-xl px-5 py-3 font-semibold text-sm hover:bg-gray-900 transition"
            >
              <Download className="w-4 h-4" />
              Last ned alle
            </button>
          </div>
        </section>

        {/* Listing */}
        {listing && (
          <section>
            <h2 className="text-xl font-bold text-black mb-4">Din annonse</h2>
            <div className="rounded-2xl border border-gray-200 overflow-hidden">
              {/* Title */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">Tittel</p>
                    <p className="text-base font-semibold text-black">{listing.tittel}</p>
                  </div>
                  <button
                    onClick={() => gateAction(() => copyText(listing.tittel, setCopiedTitle))}
                    className="flex-shrink-0 flex items-center gap-1 text-sm text-gray-500 hover:text-black transition mt-1"
                  >
                    {copiedTitle ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    {copiedTitle ? 'Kopiert' : 'Kopier'}
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">Beskrivelse</p>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{listing.beskrivelse}</p>
                  </div>
                  <button
                    onClick={() => gateAction(() => copyText(listing.beskrivelse, setCopiedDesc))}
                    className="flex-shrink-0 flex items-center gap-1 text-sm text-gray-500 hover:text-black transition"
                  >
                    {copiedDesc ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    {copiedDesc ? 'Kopiert' : 'Kopier'}
                  </button>
                </div>
              </div>
            </div>

            {/* Copy all */}
            <button
              onClick={() => gateAction(() => copyText(`${listing.tittel}\n\n${listing.beskrivelse}`, setCopiedAll))}
              className="mt-3 flex items-center gap-2 border border-gray-200 rounded-xl px-5 py-3 font-semibold text-sm hover:bg-gray-50 transition w-full justify-center"
            >
              {copiedAll ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copiedAll ? 'Kopiert!' : 'Kopier hele annonsen'}
            </button>
          </section>
        )}

        {/* Paywall hint */}
        {!isUnlocked && (
          <div className="rounded-2xl bg-gray-50 border border-gray-200 p-5 text-center flex flex-col gap-3">
            <p className="font-semibold text-black">Fornøyd med resultatet?</p>
            <p className="text-sm text-gray-500">Lås opp rene bilder uten vannmerke og kopier annonsen din.</p>
            <button
              onClick={() => setShowPaywall(true)}
              className="bg-black text-white rounded-xl py-3 font-semibold text-sm hover:bg-gray-900 transition"
            >
              Se priser →
            </button>
          </div>
        )}

        {/* New job */}
        <div className="text-center">
          <a href="/" className="text-sm text-gray-400 hover:text-black transition underline">
            Lag en ny annonse
          </a>
        </div>
      </div>

      {showPaywall && (
        <PaywallModal jobId={job.id} onClose={() => setShowPaywall(false)} />
      )}
    </main>
  )
}
