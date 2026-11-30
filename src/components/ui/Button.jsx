import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

const variants = {
  primary: 'bg-forest text-cream hover:bg-forest-dark',
  accent: 'bg-sun text-charcoal hover:bg-sun-dark',
  outline: 'border-2 border-forest text-forest hover:bg-forest hover:text-cream',
  light: 'bg-white text-forest hover:bg-cream-dark',
}

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}

// Works as a normal button, or as a link when you pass `to` (page) or `href` (outside link).
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href)
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  return (
    <button className={classes} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
