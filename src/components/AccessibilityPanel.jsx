import { useMemo, useState } from 'react'
import ToggleSwitch from './ToggleSwitch'
import { wcagContrastRatio, wcagRating, apcaContrast, apcaRating } from '../lib/colorMath'

const RATING_TONE = {
  AAA: 'bg-emerald-100 text-emerald-800',
  AA: 'bg-emerald-100 text-emerald-800',
  'AA Large': 'bg-amber-100 text-amber-800',
  Fail: 'bg-rose-100 text-rose-800',
  'Preferred (Body Text)': 'bg-emerald-100 text-emerald-800',
  'Good (Body Text)': 'bg-emerald-100 text-emerald-800',
  'Minimum (Large Text)': 'bg-amber-100 text-amber-800',
  'Large Text Only': 'bg-amber-100 text-amber-800',
  Insufficient: 'bg-rose-100 text-rose-800',
}

export default function AccessibilityPanel({ palette }) {
  const [metric, setMetric] = useState('wcag')
  const isApca = metric === 'apca'

  const pairs = useMemo(() => {
    const rows = []
    for (const fg of palette) {
      for (const bg of palette) {
        if (fg.id === bg.id) continue
        const ratio = wcagContrastRatio(fg.hex, bg.hex)
        const lc = apcaContrast(fg.hex, bg.hex)
        rows.push({
          key: `${fg.id}-${bg.id}`,
          fg,
          bg,
          ratio,
          wcag: wcagRating(ratio),
          lc,
          apca: apcaRating(lc),
        })
      }
    }
    rows.sort((a, b) => (isApca ? Math.abs(b.lc) - Math.abs(a.lc) : b.ratio - a.ratio))
    return rows
  }, [palette, isApca])

  return (
    <section
      aria-label="Accessibility contrast analysis"
      className="rounded-2xl border border-amber-200/60 bg-white/60 p-4 backdrop-blur-sm sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-semibold text-stone-800">Contrast analysis</h3>
        <ToggleSwitch
          checked={isApca}
          onChange={(checked) => setMetric(checked ? 'apca' : 'wcag')}
          labelOff="WCAG 2.1"
          labelOn="APCA"
          describedById="metric-legend"
        />
      </div>

      <ul className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto pr-1">
        {pairs.map((row) => (
          <li
            key={row.key}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200/70 bg-white/70 p-2.5 sm:flex-nowrap"
          >
            <div
              className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg text-xs font-medium"
              style={{ backgroundColor: row.bg.hex, color: row.fg.hex }}
            >
              Sample Text
            </div>
            <div className="min-w-0 flex-1 font-mono text-xs text-stone-600">
              <span className="font-semibold text-stone-800">{row.fg.hex}</span> on{' '}
              <span className="font-semibold text-stone-800">{row.bg.hex}</span>
            </div>
            <div className="font-mono text-sm font-semibold text-stone-700">
              {isApca ? `Lc ${row.lc.toFixed(1)}` : `${row.ratio.toFixed(2)}:1`}
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${RATING_TONE[isApca ? row.apca.label : row.wcag.label]}`}
            >
              {isApca ? row.apca.label : row.wcag.label}
            </span>
          </li>
        ))}
      </ul>

      <div id="metric-legend" className="mt-4 rounded-xl bg-amber-50/70 p-3 text-xs text-stone-600">
        {isApca ? (
          <>
            <p className="mb-1 font-semibold text-stone-700">
              APCA (Accessible Perceptual Contrast Algorithm) — a WCAG 3 draft method, not yet a ratified standard.
            </p>
            <p>
              Lc runs roughly −108 to +106. Positive values mean dark text on a light background; negative values mean
              light text on a dark background. <strong>90+</strong> preferred for body text · <strong>75+</strong> good
              for body text · <strong>60+</strong> minimum for large or short text · <strong>45+</strong> non-content and
              large text only · below <strong>45</strong> is insufficient.
            </p>
          </>
        ) : (
          <>
            <p className="mb-1 font-semibold text-stone-700">WCAG 2.1 relative-luminance contrast ratio.</p>
            <p>
              <strong>AAA</strong> ≥ 7:1 · <strong>AA</strong> ≥ 4.5:1 · <strong>AA Large</strong> ≥ 3:1 · below 3:1
              fails.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
