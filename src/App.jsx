import { useEffect, useMemo, useState } from 'react'
import { Shuffle, SlidersHorizontal, Sparkles, Download, Check, Palette as PaletteIcon } from 'lucide-react'
import ColorInput from './components/ColorInput'
import PaletteGrid from './components/PaletteGrid'
import AccessibilityPanel from './components/AccessibilityPanel'
import SuggestionsPanel from './components/SuggestionsPanel'
import { randomHex, normalizeHex } from './lib/colorMath'
import { paletteToCss, paletteToJson } from './lib/exportPalette'
import { encodePaletteToHash, decodePaletteFromHash } from './lib/urlState'

const SEED_HEXES = ['#2563EB', '#FFFFFF', '#1F2937']

function makeId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function seedPalette() {
  const fromHash = typeof window !== 'undefined' ? decodePaletteFromHash(window.location.hash) : null
  const hexes = fromHash && fromHash.length > 0 ? fromHash : SEED_HEXES
  return hexes.map((hex) => ({ id: makeId(), hex: normalizeHex(hex), locked: false }))
}

export default function App() {
  const [palette, setPalette] = useState(seedPalette)
  const [showAccessibility, setShowAccessibility] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [copiedExport, setCopiedExport] = useState(null)

  useEffect(() => {
    const hash = `#${encodePaletteToHash(palette)}`
    window.history.replaceState(null, '', hash)
  }, [palette])

  const existingHexes = useMemo(() => palette.map((c) => c.hex), [palette])

  function addColor(hex) {
    setPalette((prev) => [...prev, { id: makeId(), hex: normalizeHex(hex), locked: false }])
  }

  function deleteColor(id) {
    setPalette((prev) => prev.filter((c) => c.id !== id))
  }

  function toggleLock(id) {
    setPalette((prev) => prev.map((c) => (c.id === id ? { ...c, locked: !c.locked } : c)))
  }

  function randomize() {
    setPalette((prev) => prev.map((c) => (c.locked ? c : { ...c, hex: randomHex() })))
  }

  async function copyExport(kind) {
    const text = kind === 'css' ? paletteToCss(palette) : paletteToJson(palette)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedExport(kind)
      setTimeout(() => setCopiedExport(null), 1500)
    } catch {
      // Clipboard API unavailable; silently ignore.
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-orange-400 text-white shadow-sm">
            <PaletteIcon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-semibold text-stone-800 sm:text-3xl">Palette</h1>
            <p className="text-sm text-stone-600">A color palette generator for accessible color systems</p>
          </div>
        </header>

        <main className="rounded-3xl border border-amber-200/60 bg-white/50 p-4 shadow-xl backdrop-blur-md sm:p-6 lg:p-8">
          <section aria-label="Build your palette" className="mb-6">
            <ColorInput existingHexes={existingHexes} onAdd={addColor} />
          </section>

          <section aria-label="Your palette" className="mb-6">
            <PaletteGrid palette={palette} onToggleLock={toggleLock} onDelete={deleteColor} />
          </section>

          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={randomize}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-700 to-amber-700 px-3.5 font-heading text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:scale-[1.03] hover:from-orange-800 hover:to-amber-800 hover:shadow-md active:scale-100"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Randomize palette
            </button>

            <button
              type="button"
              onClick={() => setShowAccessibility((v) => !v)}
              aria-pressed={showAccessibility}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-pink-700 px-3.5 font-heading text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:scale-[1.03] hover:from-purple-800 hover:to-pink-800 hover:shadow-md active:scale-100"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {showAccessibility ? 'Hide' : 'Show'} contrast analysis
            </button>

            <button
              type="button"
              onClick={() => setShowSuggestions((v) => !v)}
              aria-pressed={showSuggestions}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-700 px-3.5 font-heading text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:scale-[1.03] hover:from-emerald-800 hover:to-teal-800 hover:shadow-md active:scale-100"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {showSuggestions ? 'Hide' : 'Show'} suggestions
            </button>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyExport('css')}
                className="flex h-10 items-center gap-1.5 rounded-lg border border-stone-300 bg-white/70 px-3 font-heading text-sm font-medium text-stone-700 shadow-sm transition-all duration-150 hover:scale-[1.03] hover:bg-white hover:shadow-md active:scale-100"
              >
                {copiedExport === 'css' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                {copiedExport === 'css' ? 'Copied CSS' : 'Export CSS'}
              </button>
              <button
                type="button"
                onClick={() => copyExport('json')}
                className="flex h-10 items-center gap-1.5 rounded-lg border border-stone-300 bg-white/70 px-3 font-heading text-sm font-medium text-stone-700 shadow-sm transition-all duration-150 hover:scale-[1.03] hover:bg-white hover:shadow-md active:scale-100"
              >
                {copiedExport === 'json' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                {copiedExport === 'json' ? 'Copied JSON' : 'Export JSON'}
              </button>
            </div>
          </div>

          {showAccessibility && palette.length > 1 && (
            <div className="mb-6">
              <AccessibilityPanel palette={palette} />
            </div>
          )}
          {showAccessibility && palette.length <= 1 && (
            <p className="mb-6 text-sm text-stone-500">Add at least two colors to run a contrast analysis.</p>
          )}

          {showSuggestions && palette.length > 0 && (
            <SuggestionsPanel palette={palette} onAdd={addColor} />
          )}
        </main>

        <p className="mt-4 text-center text-xs text-stone-500">
          Click a swatch to copy its hex code. Share this palette by copying the page URL.
        </p>
      </div>
    </div>
  )
}
