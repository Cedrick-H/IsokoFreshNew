import Button from './Button'

// Used for "nothing found" and "something went wrong" screens.
export default function StateMessage({ icon: Icon, title, text, actionLabel, onAction, to }) {
  return (
    <div className="flex flex-col items-center rounded-card bg-white px-6 py-16 text-center ring-1 ring-forest/5">
      {Icon && (
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sun/20 text-sun-dark">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h2 className="mt-5 text-xl font-bold text-forest">{title}</h2>
      {text && <p className="mt-2 max-w-md text-charcoal/70">{text}</p>}
      {(onAction || to) && (
        <div className="mt-6">
          <Button to={to} onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </div>
  )
}
