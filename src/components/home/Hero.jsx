import { Link } from 'react-router-dom'
import { Truck, Leaf, Banknote } from 'lucide-react'
import Button from '../ui/Button'
import heroImage from '../../assets/images/hero-sugarcane-juice.jpg'
import { useCatalog } from '../../context/CatalogContext'
import { formatPrice } from '../../lib/format'

const perks = [
  { icon: Leaf, text: 'Picked fresh daily' },
  { icon: Truck, text: 'Delivered to your door' },
  { icon: Banknote, text: 'Pay on delivery' },
]

export default function Hero() {
  const { products } = useCatalog()
  const spotlight = products.find((p) => p.featured && p.image) || products.find((p) => p.image)

  return (
    <section className="overflow-hidden">
      <div className="container-page grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="animate-rise-in">
          <h1 className="text-4xl font-extrabold leading-[1.1] text-forest sm:text-5xl lg:text-6xl">
            Fresh from the market, straight to your table.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-charcoal/75">
            Fruit, vegetables, pressed juices, wholemeal bread and plant-based staples. Order online and we deliver.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/shop" variant="accent" size="lg">Shop now</Button>
            <Button href="#categories" variant="outline" size="lg">Browse categories</Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm font-semibold text-forest">
                <Icon className="h-5 w-5 text-sun-dark" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-forest shadow-2xl sm:aspect-[5/6]">
            <img
              src={heroImage}
              alt="A glass of fresh sugarcane juice beside stalks of cut sugarcane"
              className="h-full w-full object-cover object-[65%_50%]"
              fetchpriority="high"
            />
          </div>
          {spotlight && (
            <Link
              to={`/product/${spotlight.slug}`}
              className="absolute -bottom-5 left-4 flex items-center gap-4 rounded-2xl bg-white p-3 pr-6 shadow-xl transition hover:-translate-y-0.5 sm:-left-6"
            >
              <img src={spotlight.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <span>
                <span className="block text-sm font-semibold text-charcoal">{spotlight.name}</span>
                <span className="block text-sm font-bold text-forest">{formatPrice(spotlight.price)}</span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
