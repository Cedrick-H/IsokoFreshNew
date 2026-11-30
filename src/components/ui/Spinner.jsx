import { Loader2 } from 'lucide-react'

export default function Spinner({ label = 'Loading...', className = 'py-20' }) {
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-3 text-forest ${className}`}>
      <Loader2 className="h-8 w-8 animate-spin" />
      <span className="text-sm font-medium text-charcoal/70">{label}</span>
    </div>
  )
}
