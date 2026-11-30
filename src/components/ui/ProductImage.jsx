import { Leaf } from 'lucide-react'

// Shows the product photo, or a neutral placeholder if none was uploaded yet.
export default function ProductImage({ src, alt, className = '' }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-cream-dark text-forest/30 ${className}`} role="img" aria-label={alt}>
        <Leaf className="h-1/4 w-1/4" />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" className={className} />
}
