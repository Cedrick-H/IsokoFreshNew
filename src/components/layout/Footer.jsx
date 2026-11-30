import { Link } from 'react-router-dom'
import { Mail, Phone, MessageCircle } from 'lucide-react'
import logo from '../../assets/logo.svg'
import { useCatalog } from '../../context/CatalogContext'
import { useAuth } from '../../context/AuthContext'
import { SITE, whatsappLink } from '../../lib/config'

export default function Footer() {
  const { categories } = useCatalog()
  const { user } = useAuth()
  const wa = whatsappLink()
  const hasContact = SITE.email || SITE.phone || wa

  return (
    <footer className="bg-forest text-cream">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="inline-block rounded-2xl bg-cream p-3">
            <img src={logo} alt={SITE.name} className="h-14 w-auto" />
          </span>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/75">
            Fresh fruit, vegetables, juices, bread and plant-based foods, delivered to your door.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Shop</h3>
          <ul className="space-y-2.5 text-sm text-cream/75">
            <li><Link to="/shop" className="hover:text-sun">All products</Link></li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop?category=${c.slug}`} className="hover:text-sun">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Company</h3>
          <ul className="space-y-2.5 text-sm text-cream/75">
            <li><Link to="/about" className="hover:text-sun">About us</Link></li>
            <li><Link to="/contact" className="hover:text-sun">Contact</Link></li>
            <li><Link to="/cart" className="hover:text-sun">Your cart</Link></li>
            <li><Link to={user ? '/account' : '/login'} className="hover:text-sun">{user ? 'My account' : 'Sign in'}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Get in touch</h3>
          <ul className="space-y-3 text-sm text-cream/75">
            {SITE.phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-sun" />
                <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:text-sun">{SITE.phone}</a>
              </li>
            )}
            {SITE.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-sun" />
                <a href={`mailto:${SITE.email}`} className="hover:text-sun">{SITE.email}</a>
              </li>
            )}
            {wa && (
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 text-sun" />
                <a href={wa} target="_blank" rel="noreferrer" className="hover:text-sun">Chat on WhatsApp</a>
              </li>
            )}
            {!hasContact && (
              <li>
                <Link to="/contact" className="hover:text-sun">Send us a message</Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/15">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-cream/60 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p>Payment on delivery available.</p>
        </div>
      </div>
    </footer>
  )
}
