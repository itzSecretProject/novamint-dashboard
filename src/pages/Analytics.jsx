import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ColumnChart, LineChart, Progress } from '../components/charts'
import { ArrowButton, Tabs } from '../components/controls'
import { Money } from '../components/Money'
import { StatCard } from '../components/StatCard'
import { TransactionIcon } from '../components/TransactionIcon'
import { cashflow, kpis, netWorthChange, palette, spending, stats, weekly, weeklyChange } from '../data'
import { money } from '../lib/format'
import { navigate } from '../lib/hooks'
import { topMerchants } from '../lib/transactions'
import { useStore } from '../store/context'

const CASHFLOW_RANGES = [
  ['6', '6M'],
  ['12', '12M'],
]

const CASHFLOW_SERIES = [
  { key: 'income', label: 'Income', color: palette.blue, area: true },
  { key: 'expense', label: 'Expenses', color: palette.pink },
]

/** Cash-flow values are in thousands: axis ticks read `2.5K`, tooltips `$2.50K`. */
function formatThousands(value, isAxis) {
  if (!isAxis) return `$${value.toFixed(2)}K`
  if (value === 0) return '0'
  return `${value.toFixed(value % 1 ? 1 : 0)}K`
}

function CashFlow() {
  const [range, setRange] = useState('12')
  const data = cashflow.slice(-Number(range))
  const latest = data.at(-1)
  const netThisMonth = (latest.income - latest.expense) * 1000

  return (
    <section className="card panel area-flow">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Cash flow</h2>
          <span className="panel__sub">
            Net this month <b className="is-up">+{money(netThisMonth, { decimals: 0 })}</b>
          </span>
        </div>
        <div className="panel__tools">
          {CASHFLOW_SERIES.map((series) => (
            <span key={series.key} className="key">
              <i style={{ background: series.color }} /> {series.label}
            </span>
          ))}
          <Tabs value={range} onChange={setRange} options={CASHFLOW_RANGES} />
        </div>
      </div>
      <LineChart
        key={range}
        className="panel__fill"
        data={data}
        xKey="m"
        format={formatThousands}
        series={CASHFLOW_SERIES}
      />
    </section>
  )
}

/** The largest category (~40%) should fill most, not all, of its bar. */
const CATEGORY_SCALE_MAX = 45

function Categories() {
  const total = stats.expense.value
  const rows = [...spending.segments].sort((a, b) => b.pct - a.pct)

  return (
    <section className="card panel area-cat">
      <div className="panel__head">
        <h2 className="panel__title">Categories</h2>
        <ArrowButton label="Open transactions" to="transactions" className="is-static" />
      </div>
      <p className="panel__sub">Spent in November</p>
      <Money value={total} className="money--flow cat__total" />
      <ul className="cat-list">
        {rows.map((segment, i) => (
          <li key={segment.id} style={{ '--i': i }}>
            <div className="cat-list__top">
              <span>
                <i style={{ background: segment.color }} />
                {segment.label}
              </span>
              <b>{money((segment.pct / 100) * total)}</b>
            </div>
            <Progress value={segment.pct} max={CATEGORY_SCALE_MAX} color={segment.color} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Weekly() {
  const total = weekly.reduce((sum, day) => sum + day.v, 0)
  // spending going down is the good direction, so it gets the "up" colour
  const improved = weeklyChange < 0
  const changeLabel = `${improved ? '−' : '+'}${Math.abs(weeklyChange)}%`

  return (
    <section className="card panel area-week">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">This week</h2>
          <span className="panel__sub">
            {money(total)} spent · <b className={improved ? 'is-up' : 'is-down'}>{changeLabel}</b> vs last week
          </span>
        </div>
        <ArrowButton label="Open transactions" to="transactions" className="is-static" />
      </div>
      <ColumnChart data={weekly} xKey="d" yKey="v" format={(value) => money(value)} />
    </section>
  )
}

function Merchants() {
  const { state } = useStore()
  const merchants = useMemo(() => topMerchants(state.transactions), [state.transactions])

  return (
    <section className="card panel area-merch">
      <div className="panel__head">
        <h2 className="panel__title">Top merchants</h2>
      </div>
      <ul className="mini-list scroll">
        {merchants.map(({ sample, total, count }, i) => (
          <li key={sample.name} style={{ '--i': i }}>
            <TransactionIcon item={sample} size={34} />
            <span className="mini-list__meta">
              <strong>{sample.name}</strong>
              <small>
                {count} payment{count === 1 ? '' : 's'}
              </small>
            </span>
            <b>{money(total)}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Insight() {
  return (
    <section className="card panel insight area-insight">
      <div className="panel__head">
        <h2 className="panel__title">
          <Sparkles size={16} /> Insight
        </h2>
      </div>
      <p className="insight__text">
        You spent <b>12% less</b> on food than last month. Keep it up and you’ll hit your MacBook goal{' '}
        <b>3 weeks earlier</b>.
      </p>
      <button type="button" className="pill-btn pill-btn--dark" onClick={() => navigate('plan')}>
        View plan
      </button>
    </section>
  )
}

export default function Analytics() {
  const { state } = useStore()
  return (
    <div className="grid grid--analytics">
      <StatCard title="Net worth" value={state.balance} change={netWorthChange} trend="up" />
      {kpis.map(({ id, ...kpi }) => (
        <StatCard key={id} {...kpi} />
      ))}
      <CashFlow />
      <Categories />
      <Weekly />
      <Merchants />
      <Insight />
    </div>
  )
}
