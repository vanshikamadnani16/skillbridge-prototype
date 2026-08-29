import { ArrowRight } from 'lucide-react'

export default function RoleCard({
  icon: Icon,
  title,
  subtitle,
  description,
  points,
  accent,
  selected,
  onSelect,
}) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
        selected
          ? 'border-accent ring-2 ring-accent/20'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div
        className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {subtitle}
      </p>
      <h3 className="mt-1 text-xl font-bold text-navy-900">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      <ul className="mt-5 space-y-2 text-sm text-slate-600">
        {points.map((point) => (
          <li key={point} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
            {point}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSelect}
        className={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
          selected
            ? 'bg-navy-900 text-white'
            : 'bg-slate-100 text-navy-900 hover:bg-navy-900 hover:text-white'
        }`}
      >
        Continue as {title.split(' ')[0]}
        <ArrowRight className="h-4 w-4" />
      </button>
    </article>
  )
}
