import { useState } from 'react'
import { Plus } from 'lucide-react'
import { isValidHex, normalizeHex } from '../lib/colorMath'

export default function ColorInput({ existingHexes, onAdd }) {
  const [pickerValue, setPickerValue] = useState('#888888')
  const [hexValue, setHexValue] = useState('')
  const [error, setError] = useState('')

  function handleHexChange(e) {
    let value = e.target.value.toUpperCase()
    if (!value.startsWith('#')) value = `#${value}`
    value = value.slice(0, 7)
    setHexValue(value)
    if (error) setError('')
  }

  function submit(hex) {
    const candidate = normalizeHex(hex)
    if (!isValidHex(candidate)) {
      setError('Enter a valid hex color, e.g. #FF9900')
      return
    }
    if (existingHexes.some((h) => normalizeHex(h) === candidate)) {
      setError('That color is already in the palette')
      return
    }
    onAdd(candidate)
    setHexValue('')
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    submit(hexValue || pickerValue)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="color-picker">
          Pick a color
        </label>
        <input
          id="color-picker"
          type="color"
          value={/^#[0-9A-Fa-f]{6}$/.test(hexValue) ? hexValue : pickerValue}
          onChange={(e) => {
            setPickerValue(e.target.value)
            setHexValue(e.target.value.toUpperCase())
            setError('')
          }}
          className="h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
          aria-label="Pick a color"
        />
        <div className="flex flex-col">
          <label className="sr-only" htmlFor="hex-input">
            Hex color code
          </label>
          <input
            id="hex-input"
            type="text"
            inputMode="text"
            maxLength={7}
            placeholder="#RRGGBB"
            value={hexValue}
            onChange={handleHexChange}
            className="h-11 w-32 rounded-lg border border-stone-300 bg-white px-3 font-mono text-sm uppercase tracking-wide text-stone-800 placeholder:text-stone-400"
          />
        </div>
      </div>
      <button
        type="submit"
        className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-700 to-orange-700 px-4 font-heading text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:scale-[1.03] hover:from-rose-800 hover:to-orange-800 hover:shadow-md active:scale-100"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add color
      </button>
      {error && (
        <p role="alert" className="self-center text-sm font-medium text-rose-600 sm:ml-1">
          {error}
        </p>
      )}
    </form>
  )
}
