export default function ToggleSwitch({ checked, onChange, labelOff, labelOn, describedById }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`font-heading text-sm font-medium transition-colors ${checked ? 'text-stone-400' : 'text-stone-700'}`}>
        {labelOff}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={describedById}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ${
          checked
            ? 'border-purple-600 bg-gradient-to-r from-purple-600 to-pink-600'
            : 'border-stone-300 bg-stone-200'
        }`}
        style={{ width: '3.25rem' }}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
            checked ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
      <span className={`font-heading text-sm font-medium transition-colors ${checked ? 'text-stone-700' : 'text-stone-400'}`}>
        {labelOn}
      </span>
    </div>
  )
}
