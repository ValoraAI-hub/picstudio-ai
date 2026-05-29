import UploadZone from '@/components/UploadZone'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
        <span className="font-bold text-lg tracking-tight">PicStudio AI</span>
        <span className="text-sm text-gray-400">Norsk annonsegenerator</span>
      </nav>

      {/* Hero */}
      <section className="flex flex-col items-center text-center px-6 pt-12 pb-8 gap-3">
        <div className="inline-block bg-black text-white text-xs font-semibold px-3 py-1 rounded-full mb-1 tracking-wide uppercase">
          Finn · Tise
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-black leading-tight max-w-lg">
          Selg raskere på Finn.<br />
          <span className="text-gray-500">Proffe bilder + ferdig annonse på 10 sekunder.</span>
        </h1>
        <p className="text-gray-500 text-base max-w-sm">
          Last opp ett bilde. Vi fikser bildet og skriver hele annonsen for deg.
        </p>
      </section>

      {/* Upload zone */}
      <section className="flex-1 px-6 pb-16">
        <UploadZone />
      </section>

      {/* Social proof strip */}
      <footer className="border-t border-gray-100 px-6 py-4 flex items-center justify-center gap-6 text-xs text-gray-400">
        <span>⚡ Tar &lt; 10 sekunder</span>
        <span>·</span>
        <span>🖼 3 varianter</span>
        <span>·</span>
        <span>📝 Ferdig annonsetekst</span>
      </footer>
    </main>
  )
}
