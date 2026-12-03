import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ColumnChart, LineChart, Progress } from '../components/charts'
import { ArrowButton, Money, Tabs, TxIcon } from '../components/ui'
import { cashflow, palette, spending, stats, weekly } from '../data'
import { money } from '../lib/format'
import { navigate } from '../lib/hooks'
import { useStore } from '../store'
import { StatCard } from './Home'

const kFormat = (v, axis) => (axis ? (v ? `${v.toFixed(v % 1 ? 1 : 0)}K` : '0') : `$${v.toFixed(2)}K`)

function CashFlow() {
  const [range, setRange] = useState('12')
  const data = cashflow.slice(-Number(range))
  const last = data[data.length - 1]
  const net = (last.income - last.expense) * 1000

  return (
    <section className="card panel area-flow">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Cash flow</h2>
          <span className="panel__sub">
            Net this month <b className="is-up">+{money(net, { decimals: 0 })}</b>
          </span>
        </div>
        <div className="panel__tools">
          <span className="key">
            <i style={{ background: palette.blue }} /> Income
          </span>
          <span className="key">
            <i style={{ background: palette.pink }} /> Expenses
          </span>
          <Tabs
            value={range}
            onChange={setRange}
            options={[
              ['6', '6M'],
              ['12', '12M'],
            ]}
          />
        </div>
      </div>
      <LineChart
        key={range}
        className="panel__fill"
        data={data}
        xKey="m"
        format={kFormat}
        series={[
          { key: 'income', label: 'Income', color: palette.blue, area: true },
          { key: 'expense', label: 'Expenses', color: palette.pink },
        ]}
      />
    </section>
  )
}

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
        {rows.map((s, i) => (
          <li key={s.id} style={{ '--i': i }}>
            <div className="cat-list__top">
              <span>
                <i style={{ background: s.color }} />
                {s.label}
              </span>
              <b>{money((s.pct / 100) * total)}</b>
            </div>
            <Progress value={s.pct} max={45} color={s.color} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Weekly() {
  const total = weekly.reduce((t, d) => t + d.v, 0)
  return (
    <section className="card panel area-week">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">This week</h2>
          <span className="panel__sub">
            {money(total)} spent · <b className="is-up">−8%</b> vs last week
          </span>
        </div>
        <ArrowButton label="Open transactions" to="transactions" className="is-static" />
      </div>
      <ColumnChart data={weekly} xKey="d" yKey="v" format={(v) => money(v)} />
    </section>
  )
}

function Merchants() {
  const { state } = useStore()
  const top = useMemo(() => {
    const map = new Map()
    state.transactions
      .filter((t) => t.amount < 0)
      .forEach((t) => {
        const m = map.get(t.name) ?? { tx: t, total: 0, count: 0 }
        m.total += -t.amount
        m.count += 1
        map.set(t.name, m)
      })
    return [...map.values()].sort((a, b) => b.total - a.total).slice(0, 4)
  }, [state.transactions])

  return (
    <section className="card panel area-merch">
      <div className="panel__head">
        <h2 className="panel__title">Top merchants</h2>
      </div>
      <ul className="mini-list scroll">
        {top.map((m, i) => (
          <li key={m.tx.name} style={{ '--i': i }}>
            <TxIcon tx={m.tx} size={34} />
            <span className="mini-list__meta">
              <strong>{m.tx.name}</strong>
              <small>
                {m.count} payment{m.count > 1 ? 's' : ''}
              </small>
            </span>
            <b>{money(m.total)}</b>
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
      <StatCard title="Net worth" value={state.balance} change={10} trend="up" />
      <StatCard title="Income" value={4812} change={8} trend="up" />
      <StatCard title="Expenses" value={2604} change={13} trend="down" />
      <StatCard title="Saved" value={2208} change={21} trend="up" />
      <CashFlow />
      <Categories />
      <Weekly />
      <Merchants />
      <Insight />
    </div>
  )
}
