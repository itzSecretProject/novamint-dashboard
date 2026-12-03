import { useState } from 'react'
import { balance, budget, card, contacts, goal, savings, spending, stats, transactions } from '../data'
import { ArrowUpRight, brandIcons, Caret, ChevronDown, FilterLines, SendCircle, VisaLogo } from './icons'

/* ---------- shared bits ---------- */

export function Money({ amount, cents, className = '' }) {
  return (
    <p className={`money ${className}`}>
      ${amount}
      {cents !== undefined && <span className="money__cents">.{cents}</span>}
    </p>
  )
}

function ArrowButton({ label, variant = '' }) {
  return (
    <button type="button" className={`arrow-btn ${variant}`} aria-label={label}>
      <ArrowUpRight size={14} />
    </button>
  )
}

/* ---------- Income / Expense ---------- */

export function StatCard({ kind }) {
  const s = stats[kind]
  return (
    <section className={`card stat area-${kind}`}>
      <h2 className="card__title">{kind === 'income' ? 'Income' : 'Expense'}</h2>
      <span className="pill-badge">
        <Caret dir={s.trend} size={7} />
        {s.change}%
      </span>
      <Money amount={s.amount} cents={s.cents} className="stat__money" />
    </section>
  )
}

/* ---------- Total balance ---------- */

export function TotalBalance() {
  return (
    <section className="card balance area-balance">
      <h2 className="card__title">Total balance</h2>
      <ArrowButton label="Open balance" variant="arrow-btn--light" />
      <Money amount={balance.amount} cents={balance.cents} className="balance__money" />
      <div className="balance__badges">
        <span className="chip-light">
          <Caret dir="up" />
          {balance.change}%
        </span>
        <span className="chip-light">{balance.delta}</span>
      </div>
      <div className="sparkline" aria-hidden="true">
        {balance.sparkline.map((h, i) => (
          <span key={i} style={{ height: h }} />
        ))}
      </div>
    </section>
  )
}

/* ---------- My goal / Savings ---------- */

export function GoalCard() {
  const pct = Math.round((goal.current / goal.target) * 100)
  return (
    <section className="card mini area-goal">
      <div className="goal__fill" style={{ width: `${pct}%` }} />
      <h2 className="card__title">My Goal</h2>
      <ArrowButton label="Open goal" />
      <p className="money mini__money">
        ${goal.current.toLocaleString('en-US')}
        <span className="goal__target">/${goal.target.toLocaleString('en-US')}</span>
      </p>
    </section>
  )
}

export function SavingsCard() {
  return (
    <section className="card mini area-savings">
      <h2 className="card__title">Savings</h2>
      <ArrowButton label="Open savings" />
      <Money amount={savings.amount} cents={savings.cents} className="mini__money" />
    </section>
  )
}

/* ---------- Top spending gauge ---------- */

// Half-circle gauge. The selected segment (and the wedge under it) is pushed
// outward from the centre by POP px, as in the mockup.
const G = { cx: 131, cy: 118, r: 107, gap: 4.5, inner: 53, outer: 99, pop: 9 }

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

export function TopSpending() {
  const [selected, setSelected] = useState(spending.selected)

  const byId = Object.fromEntries(spending.segments.map((s) => [s.id, s]))

  return (
    <section className="card spending area-spending">
      <h2 className="card__title">Top spending</h2>
      <ArrowButton label="Open top spending" />

      <svg
        className="gauge"
        viewBox="0 0 262 130"
        width="262"
        height="130"
        role="img"
        aria-label="Spending by category"
      >
        {ARCS.map((seg) => {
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
                  d={sector(a.from - 1, a.to + 1)}
                  fill="#353233"
                  stroke="#353233"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
              )}
              <path d={arc(G.r, a.from, a.to)} stroke="transparent" strokeWidth="22" fill="none" />
              <path d={arc(G.r, a.from, a.to)} stroke={a.color} strokeWidth="3.6" strokeLinecap="round" fill="none" />
            </g>
          )
        })}
      </svg>

      <p className="spending__total">{spending.total}</p>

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

export function QuickTransfer() {
  return (
    <section className="card quick area-quick">
      <h2 className="card__title">Quick transfer</h2>
      <div className="quick__row">
        {contacts.map((c) => (
          <button key={c.id} type="button" className="quick__contact" aria-label={`Send to ${c.name}`}>
            <img src={c.avatar} alt="" />
          </button>
        ))}
        <button type="button" className="quick__send" aria-label="New transfer">
          <SendCircle size={17} />
        </button>
      </div>
    </section>
  )
}

/* ---------- Budget ---------- */

const PX_PER_K = 21.33
const STACK = ['savings', 'investments', 'personal', 'fixed']

export function Budget() {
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
      <ArrowButton label="Open budget" />

      <div className="chart">
        <div className="chart__y" aria-hidden="true">
          {[6, 4, 2, 0].map((v) => (
            <span key={v} style={{ bottom: v * PX_PER_K }}>
              {v ? `${v}K` : '0'}
            </span>
          ))}
        </div>
        <div className="chart__bars">
          {months.map((mo) => (
            <div key={mo.m} className="bar">
              <div className="bar__stack" title={`${mo.m}: $${STACK.reduce((t, k) => t + mo[k], 0).toFixed(2)}K`}>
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
          ))}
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

const fmt = (n) =>
  `${n < 0 ? '-' : '+'}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function Transactions() {
  const [tab, setTab] = useState('all')
  const list = transactions.filter((t) => tab === 'all' || (tab === 'income' ? t.amount > 0 : t.amount < 0))

  return (
    <section className="card tx area-tx">
      <h2 className="card__title">Transaction history</h2>
      <ArrowButton label="Open transaction history" />

      <div className="tx__toolbar">
        <div className="tabs" role="tablist">
          {[
            ['all', 'All'],
            ['income', 'Income'],
            ['spending', 'Spending'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'is-active' : ''}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="filter-btn">
          Filter <FilterLines size={15} />
        </button>
      </div>

      <ul className="tx__list">
        {list.map((t) => {
          const Icon = brandIcons[t.brand]
          return (
            <li key={t.id} className="tx__row">
              <span className="tx__icon">
                <Icon size={20} />
              </span>
              <span className="tx__meta">
                <strong>{t.name}</strong>
                <small>{t.date}</small>
              </span>
              <span className="tx__amount">{fmt(t.amount)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------- Visa card ---------- */

export function VisaCard() {
  return (
    <section className="card visa area-visa">
      <VisaLogo height={18.5} />
      <ArrowButton label="Open card" variant="arrow-btn--glass" />
      <Money amount={card.amount} cents={card.cents} className="visa__money" />
      <div className="visa__chips">
        <span>*{card.last4}</span>
        <span>{card.expiry}</span>
      </div>
    </section>
  )
}
