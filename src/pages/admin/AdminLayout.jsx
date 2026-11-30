import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Package, Tags, ClipboardList, Mail } from 'lucide-react'

const tabs = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
]

export default function AdminLayout() {
  return (
    <div className="container-page py-8 sm:py-12">
      <h1 className="text-3xl font-bold text-forest">Dashboard</h1>
      <nav aria-label="Dashboard" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-forest text-cream' : 'bg-white text-charcoal/70 ring-1 ring-forest/10 hover:text-forest'}`
            }
          >
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  )
}
