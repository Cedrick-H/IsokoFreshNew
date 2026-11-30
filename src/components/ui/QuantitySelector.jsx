import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ value, onChange, max = 99, size = 'md' }) {
  const box = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-forest/15">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
        className={`${box} inline-flex items-center justify-center rounded-full text-forest hover:bg-forest/10 disabled:opacity-30`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-9 text-center text-sm font-bold" aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={`${box} inline-flex items-center justify-center rounded-full text-forest hover:bg-forest/10 disabled:opacity-30`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}
