import { useState } from 'react'
import { Lock, Unlock, Trash2, Check } from 'lucide-react'
import { hexToHsl, relativeLuminance } from '../lib/colorMath'

export default function SwatchCard({ color, onToggleLock, onDelete }) {
  const [copied, setCopied] = useState(false)
  const { l } = hexToHsl(color.hex)
  const lightness = Math.round(l)
  const iconOnLight = relativeLuminance(color.hex) > 0.4

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(color.hex)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard API unavailable; silently ignore.
    }
  }

  const overlayBtnBase =
    'flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-sm transition-all duration-150 focus-visible:opacity-100'
  const overlayBtnTone = iconOnLight
    ? 'bg-white/70 text-stone-800 hover:bg-white'
    : 'bg-black/30 text-white hover:bg-black/50'

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg">
      <button
        type="button"
        onClick={handleCopy}
        className="relative block h-24 w-full cursor-pointer sm:h-28"
        style={{ backgroundColor: color.hex }}
        aria-label={`Copy hex code ${color.hex} to clipboard`}
      >
        {copied && (
          <span
            className={`absolute inset-0 flex items-center justify-center gap-1 text-sm font-semibold ${iconOnLight ? 'text-stone-800' : 'text-white'}`}
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Copied
          </span>
        )}
      </button>

      <div className="absolute right-1.5 top-1.5 flex gap-1.5">
        <button
          type="button"
          onClick={() => onToggleLock(color.id)}
          aria-pressed={color.locked}
          aria-label={color.locked ? `Unlock color ${color.hex}` : `Lock color ${color.hex}`}
          className={`${overlayBtnBase} ${overlayBtnTone} ${
            color.locked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
        >
          {color.locked ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <Unlock className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => onDelete(color.id)}
          aria-label={`Delete color ${color.hex}`}
          className={`${overlayBtnBase} ${overlayBtnTone} opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between px-3 py-2">
        <span className="font-mono text-sm font-semibold text-stone-800">{color.hex}</span>
        <span className="text-xs text-stone-500">L {lightness}%</span>
      </div>
    </div>
  )
}
