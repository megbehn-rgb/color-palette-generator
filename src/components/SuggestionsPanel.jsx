import { useMemo } from 'react'
import { Plus } from 'lucide-react'
import { generateSuggestions } from '../lib/colorMath'

export default function SuggestionsPanel({ palette, onAdd }) {
  const suggestions = useMemo(() => generateSuggestions(palette.map((c) => c.hex)), [palette])

  return (
    <section
      aria-label="Suggested colors"
      className="rounded-2xl border border-amber-200/60 bg-white/60 p-4 backdrop-blur-sm sm:p-5"
    >
      <h3 className="mb-4 font-heading text-lg font-semibold text-stone-800">Suggested additions</h3>
      {suggestions.length === 0 ? (
        <p className="text-sm text-stone-500">No new suggestions — your palette already covers this space well.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {suggestions.map((s) => (
            <li
              key={s.hex}
              className="flex items-center gap-3 rounded-xl border border-stone-200/70 bg-white/70 p-2.5"
            >
              <div
                className="h-11 w-11 shrink-0 rounded-lg border border-black/5"
                style={{ backgroundColor: s.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-semibold text-stone-800">{s.hex}</p>
                <p className="text-xs leading-snug text-stone-500">{s.rationale}</p>
              </div>
              <button
                type="button"
                onClick={() => onAdd(s.hex)}
                aria-label={`Add suggested color ${s.hex} to palette`}
                className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-700 px-2.5 font-heading text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:scale-[1.04] hover:from-emerald-800 hover:to-teal-800 hover:shadow-md active:scale-100"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
