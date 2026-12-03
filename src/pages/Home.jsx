import { useState } from 'react'
import { ArrowButton, Tabs } from '../components/controls'
import { Caret, ChevronDown, FilterLines, SendCircle, VisaMark } from '../components/icons'
import { CountUp, Money } from '../components/Money'
import { SpendingGauge } from '../components/SpendingGauge'
import { StatCard } from '../components/StatCard'
import { TransactionIcon } from '../components/TransactionIcon'
import { balanceInfo, budget, contacts, savings, spending, stats } from '../data'
import { signedMoney, txDate } from '../lib/format'
import { navigate } from '../lib/hooks'
import { matchesDirection, TX_DIRECTIONS } from '../lib/transactions'
import { useStore } from '../store/context'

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
        {balanceInfo.sparkline.map((height, i) => (
          <span key={i} style={{ height, '--i': i }} />
        ))}
      </div>
    </section>
  )
}

/* ---------- My goal / Savings ---------- */

function GoalCard() {
  const { state } = useStore()
  const [goal] = state.goals
  return (
    <section className="card mini area-goal">
      <div className="goal__fill" style={{ width: `${(goal.current / goal.target) * 100}%` }} />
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

/* ---------- Top spending ---------- */

const segmentsById = Object.fromEntries(spending.segments.map((s) => [s.id, s]))

function TopSpending() {
  const [selectedId, setSelectedId] = useState(spending.selected)

  return (
    <section className="card spending area-spending">
      <h2 className="card__title">Top spending</h2>
      <ArrowButton label="Open analytics" to="analytics" />
      <SpendingGauge segments={spending.segments} selectedId={selectedId} onSelect={setSelectedId} />

      <p className="spending__total">
        <CountUp value={spending.total} decimals={2} prefix="$" />
      </p>

      <ul className="legend">
        {spending.legend.map((id) => {
          const segment = segmentsById[id]
          return (
            <li key={id} className={selectedId === id ? 'is-selected' : ''} onMouseEnter={() => setSelectedId(id)}>
              <i style={{ background: segment.color }} />
              <span>{segment.label}</span>
              <b>{segment.pct}%</b>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------- Quick transfer ---------- */

function QuickTransfer() {
  const { actions } = useStore()
  const startTransfer = (contactId) => {
    actions.selectPayee(contactId)
    navigate('payment')
  }

  return (
    <section className="card quick area-quick">
      <h2 className="card__title">Quick transfer</h2>
      <div className="quick__row">
        {contacts.slice(0, 3).map((contact) => (
          <button
            key={contact.id}
            type="button"
            className="quick__contact"
            aria-label={`Send to ${contact.name}`}
            title={contact.name}
            onClick={() => startTransfer(contact.id)}
          >
            <img src={contact.avatar} alt="" />
          </button>
        ))}
        <button type="button" className="quick__send" aria-label="New transfer" onClick={() => startTransfer(null)}>
          <SendCircle size={17} />
        </button>
      </div>
    </section>
  )
}

/* ---------- Budget ---------- */

const PX_PER_THOUSAND = 21.33
const SEGMENT_GAP_PX = 3
const STACK_ORDER = ['savings', 'investments', 'personal', 'fixed'] // bottom → top
const RANGES = [3, 6, 9]

function Budget() {
  const [range, setRange] = useState(6)
  const [menuOpen, setMenuOpen] = useState(false)
  const months = budget.months.slice(-range)

  const chooseRange = (value) => {
    setRange(value)
    setMenuOpen(false)
  }

  return (
    <section className="card budget area-budget">
      <h2 className="card__title">Budget</h2>

      <div className="budget__range">
        <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
          {range} months <ChevronDown size={13} />
        </button>
        {menuOpen && (
          <ul className="dropdown" role="listbox">
            {RANGES.map((value) => (
              <li key={value}>
                <button type="button" className={value === range ? 'is-active' : ''} onClick={() => chooseRange(value)}>
                  {value} months
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ArrowButton label="Open plan" to="plan" />

      <div className="chart">
        <div className="chart__y" aria-hidden="true">
          {[6, 4, 2, 0].map((value) => (
            <span key={value} style={{ bottom: value * PX_PER_THOUSAND }}>
              {value ? `${value}K` : '0'}
            </span>
          ))}
        </div>
        {/* keyed by range so the bars replay their grow animation */}
        <div className="chart__bars" key={range}>
          {months.map((month, i) => {
            const total = STACK_ORDER.reduce((sum, key) => sum + month[key], 0)
            return (
              <div key={month.m} className="bar" style={{ '--i': i }}>
                <span className="bar__tip" style={{ bottom: total * PX_PER_THOUSAND + 6 }}>
                  ${total.toFixed(2)}K
                </span>
                <div className="bar__stack">
                  {STACK_ORDER.map((key) => (
                    <span
                      key={key}
                      style={{
                        height: Math.max(4, month[key] * PX_PER_THOUSAND - SEGMENT_GAP_PX),
                        background: budget.segmentColors[key],
                      }}
                    />
                  ))}
                </div>
                <span className="bar__label">{month.m}</span>
              </div>
            )
          })}
        </div>
      </div>

      <ul className="budget__legend">
        {budget.legend.map((item) => (
          <li key={item.id}>
            <i style={{ background: item.color }} />
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Transaction history ---------- */

function TransactionHistory() {
  const { state } = useStore()
  const [direction, setDirection] = useState('all')
  const recent = state.transactions.filter(matchesDirection(direction)).slice(0, 5)

  return (
    <section className="card tx area-tx">
      <h2 className="card__title">Transaction history</h2>
      <ArrowButton label="Open transactions" to="transactions" />

      <div className="tx__toolbar">
        <Tabs value={direction} onChange={setDirection} options={TX_DIRECTIONS} />
        <button type="button" className="filter-btn" onClick={() => navigate('transactions')}>
          Filter <FilterLines size={15} />
        </button>
      </div>

      <ul className="tx__list" key={direction}>
        {recent.map((tx, i) => (
          <li key={tx.id} className="tx__row" style={{ '--i': i }} onClick={() => navigate('transactions')}>
            <TransactionIcon item={tx} />
            <span className="tx__meta">
              <strong>{tx.name}</strong>
              <small>{txDate(tx.date)}</small>
            </span>
            <span className="tx__amount">{signedMoney(tx.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Visa card ---------- */

function VisaCard() {
  const { state } = useStore()
  const [card] = state.cards
  return (
    <section className="card visa area-visa">
      <VisaMark height={18.5} />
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
