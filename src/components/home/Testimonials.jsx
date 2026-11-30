import { Quote } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { useCatalog } from '../../context/CatalogContext'

export default function Testimonials() {
  const { testimonials } = useCatalog()
  if (!testimonials.length) return null
  return (
    <section className="container-page py-12 sm:py-16">
      <SectionHeading title="What our customers say" />
      <div className="grid gap-5 md:grid-cols-3">
        {testimonials.slice(0, 3).map((t, i) => (
          <figure key={i} className="flex flex-col rounded-card bg-white p-7 shadow-sm ring-1 ring-forest/5">
            <Quote className="h-8 w-8 text-sun" aria-hidden="true" />
            <blockquote className="mt-4 flex-1 leading-relaxed text-charcoal/80">{t.text}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest font-bold text-cream">
                {t.name.charAt(0)}
              </span>
              <span>
                <span className="block text-sm font-semibold">{t.name}</span>
                <span className="block text-xs text-charcoal/60">{t.place}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
