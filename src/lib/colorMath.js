// Color conversion, contrast, and harmony math. Kept UI-free so it stays testable in isolation.
import { calcAPCA } from 'apca-w3'

const HEX_RE = /^#[0-9A-Fa-f]{6}$/

export function isValidHex(hex) {
  return HEX_RE.test(hex)
}

export function normalizeHex(hex) {
  return hex.toUpperCase()
}

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgbToHex({ r, g, b }) {
  const toHex = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  const d = max - min
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    switch (max) {
      case rn:
        h = ((gn - bn) / d) % 6
        break
      case gn:
        h = (bn - rn) / d + 2
        break
      default:
        h = (rn - gn) / d + 4
    }
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: s * 100, l: l * 100 }
}

export function hslToRgb({ h, s, l }) {
  const sn = s / 100
  const ln = l / 100
  const c = (1 - Math.abs(2 * ln - 1)) * sn
  const hp = ((h % 360) + 360) % 360 / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  let rp = 0
  let gp = 0
  let bp = 0
  if (hp >= 0 && hp < 1) [rp, gp, bp] = [c, x, 0]
  else if (hp < 2) [rp, gp, bp] = [x, c, 0]
  else if (hp < 3) [rp, gp, bp] = [0, c, x]
  else if (hp < 4) [rp, gp, bp] = [0, x, c]
  else if (hp < 5) [rp, gp, bp] = [x, 0, c]
  else [rp, gp, bp] = [c, 0, x]
  const m = ln - c / 2
  return { r: (rp + m) * 255, g: (gp + m) * 255, b: (bp + m) * 255 }
}

export function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex))
}

export function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl))
}

export function randomHex() {
  const n = Math.floor(Math.random() * 0x1000000)
  return `#${n.toString(16).padStart(6, '0')}`.toUpperCase()
}

// --- WCAG 2.1 relative luminance / contrast ---

function srgbChannelToLinear(c) {
  const cn = c / 255
  return cn <= 0.03928 ? cn / 12.92 : Math.pow((cn + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b)
}

export function wcagContrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA)
  const lB = relativeLuminance(hexB)
  const lighter = Math.max(lA, lB)
  const darker = Math.min(lA, lB)
  return (lighter + 0.05) / (darker + 0.05)
}

export function wcagRating(ratio) {
  if (ratio >= 7) return { label: 'AAA', pass: true }
  if (ratio >= 4.5) return { label: 'AA', pass: true }
  if (ratio >= 3) return { label: 'AA Large', pass: true }
  return { label: 'Fail', pass: false }
}

// --- APCA (WCAG 3 draft method) ---

export function apcaContrast(textHex, bgHex) {
  return calcAPCA(textHex, bgHex)
}

export function apcaRating(lc) {
  const abs = Math.abs(lc)
  if (abs >= 90) return { label: 'Preferred (Body Text)', pass: true }
  if (abs >= 75) return { label: 'Good (Body Text)', pass: true }
  if (abs >= 60) return { label: 'Minimum (Large Text)', pass: true }
  if (abs >= 45) return { label: 'Large Text Only', pass: true }
  return { label: 'Insufficient', pass: false }
}

// --- Harmony / suggestions ---

function wrapHue(h) {
  return ((h % 360) + 360) % 360
}

function hueDistance(a, b) {
  const d = Math.abs(wrapHue(a) - wrapHue(b)) % 360
  return d > 180 ? 360 - d : d
}

function isCloseHsl(a, b, threshold = 15) {
  return (
    hueDistance(a.h, b.h) <= threshold &&
    Math.abs(a.s - b.s) <= threshold &&
    Math.abs(a.l - b.l) <= threshold
  )
}

export function averageHsl(hexColors) {
  let sumSin = 0
  let sumCos = 0
  let sumS = 0
  let sumL = 0
  hexColors.forEach((hex) => {
    const { h, s, l } = hexToHsl(hex)
    const rad = (h * Math.PI) / 180
    sumSin += Math.sin(rad)
    sumCos += Math.cos(rad)
    sumS += s
    sumL += l
  })
  const n = hexColors.length
  let h = (Math.atan2(sumSin / n, sumCos / n) * 180) / Math.PI
  if (h < 0) h += 360
  return { h, s: sumS / n, l: sumL / n }
}

export function generateSuggestions(hexColors) {
  const avg = averageHsl(hexColors)
  const lightnesses = hexColors.map((hex) => hexToHsl(hex).l)

  const candidates = [
    {
      hsl: { h: wrapHue(avg.h + 180), s: avg.s, l: avg.l },
      rationale: "Complementary — opposite your palette's average hue, for high-contrast accents.",
    },
    {
      hsl: { h: wrapHue(avg.h + 30), s: avg.s, l: avg.l },
      rationale: 'Analogous (+30°) — a neighboring hue for subtle variation.',
    },
    {
      hsl: { h: wrapHue(avg.h - 30), s: avg.s, l: avg.l },
      rationale: 'Analogous (−30°) — a neighboring hue on the other side.',
    },
  ]

  if (!lightnesses.some((l) => l > 70)) {
    candidates.push({
      hsl: { h: avg.h, s: Math.max(avg.s - 10, 10), l: 85 },
      rationale: 'Light tone — this palette has nothing bright for backgrounds or highlights.',
    })
  }
  if (!lightnesses.some((l) => l < 30)) {
    candidates.push({
      hsl: { h: avg.h, s: Math.max(avg.s - 10, 10), l: 15 },
      rationale: 'Dark tone — this palette has nothing deep enough for text or emphasis.',
    })
  }
  if (!lightnesses.some((l) => l >= 30 && l <= 70)) {
    candidates.push({
      hsl: { h: avg.h, s: avg.s, l: 50 },
      rationale: 'Mid-tone — bridges the gap between your lightest and darkest colors.',
    })
  }

  candidates.push({
    hsl: { h: avg.h, s: Math.max(avg.s - 40, 5), l: avg.l },
    rationale: 'Desaturated neutral — a muted tone to balance more saturated colors.',
  })
  candidates.push({
    hsl: { h: wrapHue(avg.h + 120), s: Math.min(avg.s + 30, 95), l: 50 },
    rationale: 'Saturated accent — a vivid hue for calls to action.',
  })

  const results = []
  for (const candidate of candidates) {
    const hex = hslToHex(candidate.hsl)
    if (hexColors.some((existing) => normalizeHex(existing) === hex)) continue
    if (results.some((r) => isCloseHsl(candidate.hsl, r.hsl))) continue
    results.push({ hex, hsl: candidate.hsl, rationale: candidate.rationale })
  }

  return results.map(({ hex, rationale }) => ({ hex, rationale }))
}
