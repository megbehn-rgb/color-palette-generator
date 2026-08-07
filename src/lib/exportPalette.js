function slug(hex, index) {
  return `--color-${index + 1}-${hex.slice(1).toLowerCase()}`
}

export function paletteToCss(palette) {
  const lines = palette.map((c, i) => `  ${slug(c.hex, i)}: ${c.hex};`)
  return `:root {\n${lines.join('\n')}\n}`
}

export function paletteToJson(palette) {
  return JSON.stringify(palette.map((c) => c.hex), null, 2)
}
