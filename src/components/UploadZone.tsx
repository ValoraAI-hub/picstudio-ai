'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import GeneratingScreen from './GeneratingScreen'

export default function UploadZone() {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setError(null)
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [])

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }

  const onDragLeave = () => setDragging(false)

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  const onSubmit = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('note', note)
      const res = await fetch('/api/generate', { method: 'POST', body: formData })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Noe gikk galt')
      }
      const { jobId } = await res.json()
      router.push(`/results/${jobId}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Noe gikk galt')
      setLoading(false)
    }
  }

  if (loading) return <GeneratingScreen />

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col gap-4">
      {/* Drop zone */}
      <div
        onClick={() => !preview && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`relative rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden
          ${dragging ? 'border-black bg-gray-50 scale-[1.01]' : 'border-gray-300 hover:border-gray-500'}
          ${preview ? 'cursor-default' : ''}
        `}
        style={{ minHeight: 260 }}
      >
        {preview ? (
          <div className="relative">
            <img src={preview} alt="Forhåndsvisning" className="w-full object-cover max-h-80 rounded-2xl" />
            <button
              onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null) }}
              className="absolute top-3 right-3 bg-white/90 rounded-full px-3 py-1 text-sm font-medium shadow hover:bg-white transition"
            >
              Bytt bilde
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-10 text-gray-400">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </div>
            <div className="text-center">
              <p className="font-medium text-gray-700">Dra og slipp bildet ditt her</p>
              <p className="text-sm mt-1">eller trykk for å velge fra galleri</p>
            </div>
            <p className="text-xs text-gray-400">JPG, PNG, WEBP — maks 20 MB</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onInputChange}
        />
      </div>

      {/* Optional note — only shown after image is selected */}
      {preview && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">
            Noe vi bør vite? <span className="font-normal text-gray-400">(valgfritt)</span>
          </label>
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="F.eks. pris, tilstand, hva du vil fremheve"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-black transition placeholder:text-gray-400"
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 text-center">{error}</p>
      )}

      {/* CTA */}
      {preview && (
        <button
          onClick={onSubmit}
          disabled={loading}
          className="w-full bg-black text-white rounded-xl py-4 font-semibold text-base hover:bg-gray-900 active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Lager annonsen…' : 'Lag annonsen min →'}
        </button>
      )}

      {/* Upload CTA when no image */}
      {!preview && (
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full bg-black text-white rounded-xl py-4 font-semibold text-base hover:bg-gray-900 active:scale-[0.99] transition"
        >
          Last opp bilde
        </button>
      )}
    </div>
  )
}
