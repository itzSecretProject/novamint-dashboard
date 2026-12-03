import { navigate } from '../lib/hooks'
import { Caret } from './icons'
import { Money } from './Money'

/** Small KPI card: title, % change badge and an animated amount. */
export function StatCard({ title, value, change, trend, area, to }) {
  const className = ['card', 'stat', area && `area-${area}`, to && 'is-link'].filter(Boolean).join(' ')

  const content = (
    <>
      <h2 className="card__title">{title}</h2>
      <span className="pill-badge">
        <Caret dir={trend} size={7} />
        {change}%
      </span>
      <Money value={value} className="stat__money" />
    </>
  )

  if (!to) return <section className={className}>{content}</section>

  return (
    <section
      className={className}
      role="link"
      tabIndex={0}
      onClick={() => navigate(to)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(to)}
    >
      {content}
    </section>
  )
}
