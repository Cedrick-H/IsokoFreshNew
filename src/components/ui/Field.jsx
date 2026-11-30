// A labelled form field with an error message. Use as="select" or as="textarea" for those types.
export default function Field({ label, error, hint, as: Tag = 'input', className = '', id, ...props }) {
  const fieldId = id || props.name
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-charcoal">
          {label}
        </label>
      )}
      <Tag
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm placeholder:text-charcoal/40 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 ${error ? 'border-red-500' : 'border-forest/20'}`}
        {...props}
      />
      {hint && !error && <p className="mt-1.5 text-xs text-charcoal/60">{hint}</p>}
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
