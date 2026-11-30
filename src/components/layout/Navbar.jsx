import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Search, ShoppingBag, User, Menu, X } from 'lucide-react'
import logo from '../../assets/logo.svg'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { SITE } from '../../lib/config'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { count } = useCart()
  const { user, isAdmin } = useAuth()
  const accountTo = user ? '/account' : '/login'
  const accountLabel = user ? 'My account' : 'Sign in'
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Close the mobile menu whenever the page changes.
  useEffect(() => setOpen(false), [pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
    setQuery('')
    setOpen(false)
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${isActive ? 'text-forest' : 'text-charcoal/70 hover:text-forest'}`

  return (
    <header className="sticky top-0 z-50 border-b border-forest/10 bg-cream/90 backdrop-blur">
      <div className="container-page flex h-20 items-center justify-between gap-4">
        <Link to="/" aria-label={`${SITE.name} home`} className="shrink-0">
          <img src={logo} alt={SITE.name} className="h-14 w-auto" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} role="search" className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="w-48 rounded-full border border-forest/15 bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-charcoal/40 focus:w-60 focus:border-forest/40 focus:outline-none focus:ring-0 transition-all"
            />
          </form>

          {isAdmin && (
            <Link to="/admin" className="hidden rounded-full bg-sun/25 px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-sun/40 xl:inline-flex">
              Dashboard
            </Link>
          )}

          <Link
            to={accountTo}
            aria-label={accountLabel}
            className="hidden h-11 w-11 items-center justify-center rounded-full text-charcoal transition hover:bg-forest/10 sm:inline-flex"
          >
            <User className="h-5 w-5" />
          </Link>

          <Link
            to="/cart"
            aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest text-cream transition hover:bg-forest-dark"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1 text-[11px] font-bold text-charcoal">
                {count}
              </span>
            )}
          </Link>

          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-charcoal hover:bg-forest/10 lg:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-forest/10 bg-cream lg:hidden">
          <div className="container-page space-y-4 py-5">
            <form onSubmit={handleSearch} role="search" className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="w-full rounded-full border border-forest/15 bg-white py-3 pl-10 pr-4 text-sm"
              />
            </form>
            <nav className="flex flex-col" aria-label="Mobile">
              {[...links, { to: accountTo, label: accountLabel }, ...(isAdmin ? [{ to: '/admin', label: 'Dashboard' }] : [])].map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-3 text-base font-semibold ${isActive ? 'bg-forest text-cream' : 'text-charcoal hover:bg-forest/10'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
