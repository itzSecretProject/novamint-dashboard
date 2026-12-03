import { useState } from 'react'
import { Caret, ChevronDown, FilterLines, SendCircle, VisaLogo } from '../components/icons'
import { ArrowButton, CountUp, Money, Tabs, TxIcon } from '../components/ui'
import { balanceInfo, budget, contacts, savings, spending, stats } from '../data'
import { signedMoney, txDate } from '../lib/format'
import { navigate } from '../lib/hooks'
import { useStore } from '../store'

/* ---------- Income / Expense ---------- */

export function StatCard({ title, value, change, trend, area, to }) {
  return (
    <section className={`card stat ${area ? `area-${area}` : ''}`} onClick={to ? () => navigate(to) : undefined}>
      <h2 className="card__title">{title}</h2>
      <span className="pill-badge">
        <Caret dir={trend} size={7} />
        {change}%
      </span>
      <Money value={value} className="stat__money" />
    </section>
  )
}

/* ---------- Total balance ---------- */

function TotalBalance() {
  const { state } = useStore()
  return (
    <section className="card balance area-balance">
      <h2 className="card__title">Total balance</h2>
      <ArrowButton label="Open analytics" variant="arrow-btn--light" to="analytics" />
      <Money value={state.balance} className="balance__money" duration={1400} />
      <div className="balance__badges">
        <span className="chip-light">
          <Caret dir="up" />
          {balanceInfo.change}%
        </span>
        <span className="chip-light">{balanceInfo.delta}</span>
      </div>
      <div className="sparkline" aria-hidden="true">
        {balanceInfo.sparkline.map((h, i) => (
          <span key={i} style={{ height: h, '--i': i }} />
        ))}
      </div>
    </section>
  )
}

/* ---------- My goal / Savings ---------- */

function GoalCard() {
  const { state } = useStore()
  const goal = state.goals[0]
  const pct = (goal.current / goal.target) * 100
  return (
    <section className="card mini area-goal">
      <div className="goal__fill" style={{ width: `${pct}%` }} />
      <h2 className="card__title">My Goal</h2>
      <ArrowButton label="Open plan" to="plan" />
      <p className="money mini__money">
        <CountUp value={goal.current} prefix="$" />
        <span className="goal__target">/${goal.target.toLocaleString('en-US')}</span>
      </p>
    </section>
  )
}

function SavingsCard() {
  return (
    <section className="card mini area-savings">
      <h2 className="card__title">Savings</h2>
      <ArrowButton label="Open plan" to="plan" />
      <Money value={savings.value} className="mini__money" />
    </section>
  )
}

/* ---------- Top spending gauge ---------- */

// Half-circle gauge. The selected segment (and the wedge under it) is pushed
// outward from the centre by `pop` px, as in the mockup.
export const G = { cx: 131, cy: 118, r: 107, gap: 4.5, inner: 53, outer: 99, pop: 9 }

const polar = (r, deg) => {
  const a = (deg * Math.PI) / 180
  return [G.cx + r * Math.cos(a), G.cy - r * Math.sin(a)]
}

function arc(r, from, to) {
  const [x1, y1] = polar(r, from)
  const [x2, y2] = polar(r, to)
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
}

function sector(from, to) {
  const [ax, ay] = polar(G.outer, from)
  const [bx, by] = polar(G.outer, to)
  const [cx, cy] = polar(G.inner, to)
  const [dx, dy] = polar(G.inner, from)
  return `M${ax} ${ay} A${G.outer} ${G.outer} 0 0 1 ${bx} ${by} L${cx} ${cy} A${G.inner} ${G.inner} 0 0 0 ${dx} ${dy} Z`
}

function popOffset(a) {
  const mid = (((a.from + a.to) / 2) * Math.PI) / 180
  return `translate(${G.pop * Math.cos(mid)}px, ${-G.pop * Math.sin(mid)}px)`
}

const ARCS = (() => {
  const usable = 180 - G.gap * (spending.segments.length - 1)
  return spending.segments.reduce((list, s) => {
    const from = list.length ? list[list.length - 1].to - G.gap : 180
    return [...list, { ...s, from, to: from - (s.pct / 100) * usable }]
  }, [])
})()

const byId = Object.fromEntries(spending.segments.map((s) => [s.id, s]))

function TopSpending() {
  const [selected, setSelected] = useState(spending.selected)

  return (
    <section className="card spending area-spending">
      <h2 className="card__title">Top spending</h2>
      <ArrowButton label="Open analytics" to="analytics" />

      <svg
        className="gauge"
        viewBox="0 0 262 130"
        width="262"
        height="130"
        role="img"
        aria-label="Spending by category"
      >
        {ARCS.map((seg, i) => {
          // the popped-out segment overlaps its neighbours' gaps slightly
          const a = seg.id === selected ? { ...seg, from: seg.from + 2.5, to: seg.to - 2.5 } : seg
          return (
            <g
              key={a.id}
              className="gauge__seg"
              style={{ transform: a.id === selected ? popOffset(a) : 'none' }}
              onMouseEnter={() => setSelected(a.id)}
            >
              {a.id === selected && (
                <path
                  className="gauge__wedge"
                  d={sector(a.from - 1, a.to + 1)}
                  fill="#353233"
                  stroke="#353233"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
              )}
              <path d={arc(G.r, a.from, a.to)} stroke="transparent" strokeWidth="22" fill="none" />
              <path
                className="gauge__arc"
                style={{ '--i': i }}
                pathLength="1"
                d={arc(G.r, a.from, a.to)}
                stroke={a.color}
                strokeWidth="3.6"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )
        })}
      </svg>

      <p className="spending__total">
        <CountUp value={spending.total} decimals={2} prefix="$" />
      </p>

      <ul className="legend">
        {spending.legend.map((id) => {
          const s = byId[id]
          return (
            <li key={id} className={selected === id ? 'is-selected' : ''} onMouseEnter={() => setSelected(id)}>
              <i style={{ background: s.color }} />
              <span>{s.label}</span>
              <b>{s.pct}%</b>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------- Quick transfer ---------- */

function QuickTransfer() {
  const { act } = useStore()
  const go = (id) => {
    act('setPayee', { id })
    navigate('payment')
  }
  return (
    <section className="card quick area-quick">
      <h2 className="card__title">Quick transfer</h2>
      <div className="quick__row">
        {contacts.slice(0, 3).map((c) => (
          <button
            key={c.id}
            type="button"
            className="quick__contact"
            aria-label={`Send to ${c.name}`}
            title={c.name}
            onClick={() => go(c.id)}
          >
            <img src={c.avatar} alt="" />
          </button>
        ))}
        <button type="button" className="quick__send" aria-label="New transfer" onClick={() => go(null)}>
          <SendCircle size={17} />
        </button>
      </div>
    </section>
  )
}

/* ---------- Budget ---------- */

const PX_PER_K = 21.33
const STACK = ['savings', 'investments', 'personal', 'fixed']

function Budget() {
  const [range, setRange] = useState(6)
  const [open, setOpen] = useState(false)
  const months = budget.months.slice(-range)

  return (
    <section className="card budget area-budget">
      <h2 className="card__title">Budget</h2>

      <div className="budget__range">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {range} months <ChevronDown size={13} />
        </button>
        {open && (
          <ul className="dropdown" role="listbox">
            {[3, 6, 9].map((n) => (
              <li key={n}>
                <button
                  type="button"
                  className={n === range ? 'is-active' : ''}
                  onClick={() => {
                    setRange(n)
                    setOpen(false)
                  }}
                >
                  {n} months
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ArrowButton label="Open plan" to="plan" />

      <div className="chart">
        <div className="chart__y" aria-hidden="true">
          {[6, 4, 2, 0].map((v) => (
            <span key={v} style={{ bottom: v * PX_PER_K }}>
              {v ? `${v}K` : '0'}
            </span>
          ))}
        </div>
        <div className="chart__bars" key={range}>
          {months.map((mo, i) => {
            const total = STACK.reduce((t, k) => t + mo[k], 0)
            return (
              <div key={mo.m} className="bar" style={{ '--i': i }}>
                <span className="bar__tip" style={{ bottom: total * PX_PER_K + 6 }}>
                  ${total.toFixed(2)}K
                </span>
                <div className="bar__stack">
                  {STACK.map((k) => (
                    <span
                      key={k}
                      style={{
                        height: Math.max(4, mo[k] * PX_PER_K - 3),
                        background: budget.segmentColors[k],
                      }}
                    />
                  ))}
                </div>
                <span className="bar__label">{mo.m}</span>
              </div>
            )
          })}
        </div>
      </div>

      <ul className="budget__legend">
        {budget.legend.map((l) => (
          <li key={l.id}>
            <i style={{ background: l.color }} />
            {l.label}
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Transaction history ---------- */

function TransactionHistory() {
  const { state } = useStore()
  const [tab, setTab] = useState('all')
  const list = state.transactions
    .filter((t) => tab === 'all' || (tab === 'income' ? t.amount > 0 : t.amount < 0))
    .slice(0, 5)

  return (
    <section className="card tx area-tx">
      <h2 className="card__title">Transaction history</h2>
      <ArrowButton label="Open transactions" to="transactions" />

      <div className="tx__toolbar">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            ['all', 'All'],
            ['income', 'Income'],
            ['spending', 'Spending'],
          ]}
        />
        <button type="button" className="filter-btn" onClick={() => navigate('transactions')}>
          Filter <FilterLines size={15} />
        </button>
      </div>

      <ul className="tx__list" key={tab}>
        {list.map((t, i) => (
          <li key={t.id} className="tx__row" style={{ '--i': i }} onClick={() => navigate('transactions')}>
            <TxIcon tx={t} />
            <span className="tx__meta">
              <strong>{t.name}</strong>
              <small>{txDate(t.date)}</small>
            </span>
            <span className="tx__amount">{signedMoney(t.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Visa card ---------- */

function VisaCard() {
  const { state } = useStore()
  const card = state.cards[0]
  return (
    <section className="card visa area-visa">
      <VisaLogo height={18.5} />
      <ArrowButton label="Open cards" variant="arrow-btn--glass" to="cards" />
      <Money value={card.balance} className="visa__money" />
      <div className="visa__chips">
        <span>*{card.last4}</span>
        <span>{card.expiry}</span>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="grid grid--home">
      <StatCard area="income" title="Income" to="analytics" {...stats.income} />
      <StatCard area="expense" title="Expense" to="analytics" {...stats.expense} />
      <TotalBalance />
      <TransactionHistory />
      <TopSpending />
      <GoalCard />
      <SavingsCard />
      <Budget />
      <VisaCard />
      <QuickTransfer />
    </div>
  )
}
