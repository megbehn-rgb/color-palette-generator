import SwatchCard from './SwatchCard'

export default function PaletteGrid({ palette, onToggleLock, onDelete }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {palette.map((color) => (
        <SwatchCard key={color.id} color={color} onToggleLock={onToggleLock} onDelete={onDelete} />
      ))}
    </div>
  )
}
