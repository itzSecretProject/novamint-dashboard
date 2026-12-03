import { CircleCheck, Download, Flag, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Tabs } from '../components/controls'
import { Money } from '../components/Money'
import { StatCard } from '../components/StatCard'
import { CategoryIcon, TransactionIcon } from '../components/TransactionIcon'
import { categories, contactsById, transactionTrends } from '../data'
import { longDate, money, signedMoney, time, txDate } from '../lib/format'
import {
  groupByDay,
  matchesDirection,
  referenceFor,
  sumIncome,
  sumSpending,
  summarizeByCategory,
  TX_DIRECTIONS,
} from '../lib/transactions'
import { useStore } from '../store/context'

/** Rows past this index all share the last stagger delay. */
const MAX_STAGGER = 12

function CategoryFilter({ transactions, value, onChange }) {
  const rows = useMemo(() => summarizeByCategory(transactions), [transactions])

  return (
    <section className="card panel area-cats">
      <div className="panel__head">
        <h2 className="panel__title">Categories</h2>
        {value && (
          <button type="button" className="link-btn" onClick={() => onChange(null)}>
            Clear
          </button>
        )}
      </div>
      <ul className="cat-filter scroll">
        {rows.map((row, i) => {
          const isActive = value === row.name
          return (
            <li key={row.name} style={{ '--i': i }}>
              <button
                type="button"
                className={isActive ? 'is-active' : ''}
                aria-pressed={isActive}
                onClick={() => onChange(isActive ? null : row.name)}
              >
                <span className="cat-filter__icon" style={{ color: categories[row.name]?.color }}>
                  <CategoryIcon name={categories[row.name]?.icon} size={15} />
                </span>
                <span className="cat-filter__name">{row.name}</span>
                <span className="cat-filter__count">{row.count}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function TransactionDetail({ tx, cards }) {
  if (!tx) {
    return (
      <section className="card panel area-detail detail detail--empty">
        <p>Select a transaction to see its details.</p>
      </section>
    )
  }

  const contact = tx.contact && contactsById[tx.contact]
  const card = cards.find((c) => c.id === tx.card)
  const rows = [
    ['Date', longDate(tx.date)],
    ['Time', time(tx.date)],
    ['Category', tx.category],
    contact && ['Contact', contact.handle],
    card && ['Payment method', `${card.label} •${card.last4}`],
    ['Transaction ID', referenceFor(tx)],
    tx.note && ['Note', tx.note],
  ].filter(Boolean)

  return (
    <section className="card panel area-detail detail" key={tx.id}>
      <div className="panel__head">
        <h2 className="panel__title">Details</h2>
      </div>
      <div className="detail__hero">
        <TransactionIcon item={tx} size={64} />
        <strong>{tx.name}</strong>
        <span className="detail__date">{txDate(tx.date)}</span>
        <Money value={tx.amount} sign className={`money--flow detail__amount${tx.amount > 0 ? ' is-in' : ''}`} />
        <span className="status">
          <CircleCheck size={14} /> Completed
        </span>
      </div>
      <dl className="detail__rows">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="detail__actions">
        <button type="button" className="pill-btn">
          <Download size={15} /> Receipt
        </button>
        <button type="button" className="pill-btn pill-btn--dark">
          <Flag size={15} /> Report
        </button>
      </div>
    </section>
  )
}

function SearchField({ value, onChange }) {
  return (
    <label className="search">
      <Search size={15} />
      <input
        type="search"
        placeholder="Search"
        aria-label="Search transactions"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={14} />
        </button>
      )}
    </label>
  )
}

export default function Transactions() {
  const { state } = useStore()
  const { transactions } = state
  const [direction, setDirection] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)
  const [selectedId, setSelectedId] = useState(transactions[0]?.id)

  const needle = query.trim().toLowerCase()
  const visible = transactions.filter(
    (tx) =>
      matchesDirection(direction)(tx) &&
      (!category || tx.category === category) &&
      (!needle || `${tx.name} ${tx.category}`.toLowerCase().includes(needle)),
  )
  const groups = groupByDay(visible, longDate)
  const net = visible.reduce((sum, tx) => sum + tx.amount, 0)
  const selected = transactions.find((tx) => tx.id === selectedId)

  return (
    <div className="grid grid--tx">
      <StatCard title="Money in" value={sumIncome(transactions)} {...transactionTrends.moneyIn} />
      <StatCard title="Money out" value={sumSpending(transactions)} {...transactionTrends.moneyOut} />
      <CategoryFilter transactions={transactions} value={category} onChange={setCategory} />

      <section className="card panel area-list">
        <div className="panel__head">
          <div className="panel__heading">
            <h2 className="panel__title">All transactions</h2>
            <span className="panel__sub">
              {visible.length} of {transactions.length} · net {signedMoney(net)}
            </span>
          </div>
        </div>

        <div className="list-tools">
          <SearchField value={query} onChange={setQuery} />
          <Tabs value={direction} onChange={setDirection} options={TX_DIRECTIONS} />
        </div>

        {category && (
          <div className="active-filter">
            Category: <b>{category}</b>
            <button type="button" aria-label="Remove category filter" onClick={() => setCategory(null)}>
              <X size={12} />
            </button>
          </div>
        )}

        <div className="tx-groups scroll">
          {groups.length === 0 && <p className="empty">No transactions match your filters.</p>}
          {groups.map((group) => (
            <div key={group.key} className="tx-group">
              <h3>{group.label}</h3>
              <ul>
                {group.items.map(({ tx, index }) => (
                  <li key={tx.id} style={{ '--i': Math.min(index + 1, MAX_STAGGER) }}>
                    <button
                      type="button"
                      className={`tx-item${tx.id === selectedId ? ' is-active' : ''}`}
                      onClick={() => setSelectedId(tx.id)}
                    >
                      <TransactionIcon item={tx} />
                      <span className="tx__meta">
                        <strong>{tx.name}</strong>
                        <small>
                          {tx.category} · {time(tx.date)}
                        </small>
                      </span>
                      <span className={`tx__amount${tx.amount > 0 ? ' is-in' : ''}`}>{signedMoney(tx.amount)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="list-foot">
          Showing {visible.length} transactions · {money(sumSpending(visible))} spent
        </p>
      </section>

      <TransactionDetail tx={selected} cards={state.cards} />
    </div>
  )
}
