'use client'

import { useState } from 'react'
import { Download, Copy, Check, Share2 } from 'lucide-react'
import type { Job } from '@/lib/supabase'

export default function UnlockedClient({ job }: { job: Job }) {
  const [copiedTitle, setCopiedTitle] = useState(false)
  const [copiedDesc, setCopiedDesc] = useState(false)
  const [copiedAll, setCopiedAll] = useState(false)
  const listing = job.listing_json

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    await navigator.clipboard.writeText(text)
    setter(true)
    setTimeout(() => setter(false), 2000)
  }

  const downloadImage = (url: string, index: number) => {
    const a = document.createElement('a')
    a.href = url
    a.download = `picstudio-variant-${index + 1}.jpg`
    a.click()
  }

  const downloadAll = () => {
    job.variant_urls.forEach((url, i) => downloadImage(url, i))
  }

  return (
    <main className="min-h-screen bg-white">
      <nav className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <a href="/" className="font-bold text-lg tracking-tight">PicStudio AI</a>
        <span className="text-xs bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full">Låst opp ✓</span>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8 flex flex-col gap-10">

        {/* Success message */}
        <div className="text-center">
          <div className="text-4xl mb-2">🎉</div>
          <h1 className="text-2xl font-extrabold text-black">Klar til å legges ut!</h1>
          <p className="text-gray-500 text-sm mt-1">Last ned bildene og kopier annonsen din.</p>
        </div>

        {/* Clean images */}
        <section>
          <h2 className="text-lg font-bold text-black mb-4">Rene bilder</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {job.variant_urls.map((url, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm group">
                <img src={url} alt={`Variant ${i + 1}`} className="w-full object-cover" />
                <button
                  onClick={() => downloadImage(url, i)}
                  className="absolute bottom-2 right-2 bg-white/90 rounded-full p-2 shadow opacity-0 group-hover:opacity-100 transition"
                  title="Last ned"
                >
                  <Download className="w-4 h-4 text-black" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={downloadAll}
            className="mt-4 flex items-center gap-2 bg-black text-white rounded-xl px-5 py-3 font-semibold text-sm hover:bg-gray-900 transition"
          >
            <Download className="w-4 h-4" />
            Last ned alle
          </button>
        </section>

        {/* Listing */}
        {listing && (
          <section>
            <h2 className="text-lg font-bold text-black mb-4">Din annonse</h2>
            <div className="rounded-2xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">Tittel</p>
                    <p className="text-base font-semibold text-black">{listing.tittel}</p>
                  </div>
                  <button
                    onClick={() => copyText(listing.tittel, setCopiedTitle)}
                    className="flex-shrink-0 flex items-center gap-1 text-sm text-gray-500 hover:text-black transition mt-1"
                  >
                    {copiedTitle ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    {copiedTitle ? 'Kopiert' : 'Kopier'}
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">Beskrivelse</p>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{listing.beskrivelse}</p>
                  </div>
                  <button
                    onClick={() => copyText(listing.beskrivelse, setCopiedDesc)}
                    className="flex-shrink-0 flex items-center gap-1 text-sm text-gray-500 hover:text-black transition"
                  >
                    {copiedDesc ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    {copiedDesc ? 'Kopiert' : 'Kopier'}
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => copyText(`${listing.tittel}\n\n${listing.beskrivelse}`, setCopiedAll)}
              className="mt-3 flex items-center gap-2 border border-gray-200 rounded-xl px-5 py-3 font-semibold text-sm hover:bg-gray-50 transition w-full justify-center"
            >
              {copiedAll ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copiedAll ? 'Kopiert!' : 'Kopier hele annonsen'}
            </button>
          </section>
        )}

        {/* Share prompt */}
        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-5 text-center flex flex-col gap-3">
          <Share2 className="w-6 h-6 mx-auto text-gray-400" />
          <p className="font-semibold text-black">Fornøyd? Del resultatet</p>
          <p className="text-sm text-gray-500">Vis andre hva PicStudio AI kan gjøre for deg.</p>
          <button
            onClick={() => {
              const text = `Laget denne annonsen på 10 sekunder med PicStudio AI 🚀 ${window.location.origin}`
              if (navigator.share) {
                navigator.share({ title: 'PicStudio AI', text, url: window.location.origin })
              } else {
                navigator.clipboard.writeText(text)
              }
            }}
            className="flex items-center gap-2 justify-center border border-gray-300 rounded-xl px-5 py-3 font-semibold text-sm hover:bg-white transition mx-auto"
          >
            <Share2 className="w-4 h-4" />
            Del resultatet
          </button>
        </div>

        <div className="text-center">
          <a href="/" className="text-sm text-gray-400 hover:text-black transition underline">
            Lag en ny annonse
          </a>
        </div>
      </div>
    </main>
  )
}
