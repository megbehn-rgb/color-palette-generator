import { isValidHex, normalizeHex } from './colorMath'

export function encodePaletteToHash(palette) {
  return palette.map((c) => c.hex.slice(1)).join('-')
}

export function decodePaletteFromHash(hash) {
  const raw = hash.replace(/^#/, '')
  if (!raw) return null
  const hexes = raw.split('-').map((h) => normalizeHex(`#${h}`))
  if (hexes.length === 0 || !hexes.every(isValidHex)) return null
  return hexes
}
