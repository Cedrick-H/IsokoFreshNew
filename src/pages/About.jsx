import { Leaf, Eye, Target, ShieldCheck, HeartHandshake, Truck } from 'lucide-react'
import Button from '../components/ui/Button'
import heroImage from '../assets/images/fruits-vegetables.jpg'

// Edit the wording below so it tells your own story.
const pillars = [
  { icon: Leaf, title: 'Fresh first', text: 'We choose produce and prepare food in small batches so what reaches you is fresh.' },
  { icon: ShieldCheck, title: 'Quality you can trust', text: 'Every product is checked before it leaves us. If something is not right, we make it right.' },
  { icon: HeartHandshake, title: 'Fair and friendly', text: 'Honest prices, clear information and people you can talk to when you need help.' },
  { icon: Truck, title: 'Easy delivery', text: 'Order online and we bring it to your door. You pay when it arrives.' },
]

export default function About() {
  return (
    <div>
      <section className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight text-forest sm:text-5xl">Good food, simply and honestly.</h1>
          <p className="mt-6 text-lg leading-relaxed text-charcoal/75">
            Isoko Fresh brings fresh fruit, vegetables, juices, bread and plant-based foods from the market to your table. We make it easy to shop for good food online, without compromising on quality.
          </p>
          <div className="mt-8"><Button to="/shop" variant="accent" size="lg">Shop our products</Button></div>
        </div>
        <img src={heroImage} alt="A colourful selection of fresh fruit and vegetables" className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-xl" />
      </section>

      <section className="bg-white/60 py-14 sm:py-16">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <div className="rounded-card bg-forest p-8 text-cream sm:p-10">
            <Target className="h-8 w-8 text-sun" />
            <h2 className="mt-4 text-2xl font-bold">Our mission</h2>
            <p className="mt-3 leading-relaxed text-cream/85">To make fresh, wholesome food easy to find and easy to order, and to serve every customer with care.</p>
          </div>
          <div className="rounded-card bg-sun p-8 sm:p-10">
            <Eye className="h-8 w-8 text-forest" />
            <h2 className="mt-4 text-2xl font-bold">Our vision</h2>
            <p className="mt-3 leading-relaxed text-charcoal/85">To be the first place families think of when they want fresh, healthy food delivered with a smile.</p>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <h2 className="text-2xl font-bold text-forest sm:text-3xl">Our commitment to quality</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-card bg-white p-6 ring-1 ring-forest/5">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
