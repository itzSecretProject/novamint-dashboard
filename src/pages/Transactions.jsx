import { CircleCheck, Download, Flag, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Glyph, Money, Tabs, TxIcon, getContact } from '../components/ui'
import { categories } from '../data'
import { dayKey, longDate, money, signedMoney, time, txDate } from '../lib/format'
import { useStore } from '../store'
import { StatCard } from './Home'

function CategoryFilter({ list, value, onChange }) {
  const rows = useMemo(() => {
    const map = new Map()
    list.forEach((t) => {
      const r = map.get(t.category) ?? { name: t.category, count: 0, total: 0 }
      r.count += 1
      r.total += t.amount
      map.set(t.category, r)
    })
    return [...map.values()].sort((a, b) => b.count - a.count)
  }, [list])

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
        {rows.map((r, i) => (
          <li key={r.name} style={{ '--i': i }}>
            <button
              type="button"
              className={value === r.name ? 'is-active' : ''}
              onClick={() => onChange(value === r.name ? null : r.name)}
            >
              <span className="cat-filter__icon" style={{ color: categories[r.name]?.color }}>
                <Glyph name={categories[r.name]?.icon} size={15} />
              </span>
              <span className="cat-filter__name">{r.name}</span>
              <span className="cat-filter__count">{r.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Detail({ tx }) {
  if (!tx) {
    return (
      <section className="card panel area-detail detail detail--empty">
        <p>Select a transaction to see its details.</p>
      </section>
    )
  }
  const contact = tx.contact && getContact(tx.contact)
  const rows = [
    ['Date', longDate(tx.date)],
    ['Time', time(tx.date)],
    ['Category', tx.category],
    [
      'Payment method',
      tx.card === 'master' ? 'Mastercard •3021' : tx.card === 'virtual' ? 'Virtual •8840' : 'Visa •7954',
    ],
    ['Transaction ID', `NVM-${tx.id.toUpperCase().slice(0, 8)}-${tx.date.slice(5, 7)}${tx.date.slice(8, 10)}`],
  ]
  if (contact) rows.splice(3, 0, ['Contact', contact.handle])
  if (tx.note) rows.push(['Note', tx.note])

  return (
    <section className="card panel area-detail detail" key={tx.id}>
      <div className="panel__head">
        <h2 className="panel__title">Details</h2>
      </div>
      <div className="detail__hero">
        <TxIcon tx={tx} size={64} />
        <strong>{tx.name}</strong>
        <span className="detail__date">{txDate(tx.date)}</span>
        <Money value={tx.amount} sign className={`money--flow detail__amount${tx.amount > 0 ? ' is-in' : ''}`} />
        <span className="status">
          <CircleCheck size={14} /> Completed
        </span>
      </div>
      <dl className="detail__rows">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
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

export default function Transactions() {
  const { state } = useStore()
  const all = state.transactions
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState(null)
  const [selectedId, setSelectedId] = useState(all[0]?.id)

  const moneyIn = all.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const moneyOut = all.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0)

  const list = all.filter(
    (t) =>
      (tab === 'all' || (tab === 'income' ? t.amount > 0 : t.amount < 0)) &&
      (!cat || t.category === cat) &&
      (!query || `${t.name} ${t.category}`.toLowerCase().includes(query.toLowerCase())),
  )

  const groups = []
  list.forEach((t) => {
    const k = dayKey(t.date)
    const g = groups[groups.length - 1]
    if (g?.key === k) g.items.push(t)
    else groups.push({ key: k, label: longDate(t.date), items: [t] })
  })

  const selected = all.find((t) => t.id === selectedId)
  let row = 0

  return (
    <div className="grid grid--tx">
      <StatCard title="Money in" value={moneyIn} change={14} trend="up" />
      <StatCard title="Money out" value={moneyOut} change={6} trend="down" />
      <CategoryFilter list={all} value={cat} onChange={setCat} />

      <section className="card panel area-list">
        <div className="panel__head">
          <div className="panel__heading">
            <h2 className="panel__title">All transactions</h2>
            <span className="panel__sub">
              {list.length} of {all.length} · net {signedMoney(list.reduce((s, t) => s + t.amount, 0))}
            </span>
          </div>
        </div>
        <div className="list-tools">
          <label className="search">
            <Search size={15} />
            <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={14} />
              </button>
            )}
          </label>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              ['all', 'All'],
              ['income', 'Income'],
              ['spending', 'Spending'],
            ]}
          />
        </div>
        {cat && (
          <div className="active-filter">
            Category: <b>{cat}</b>
            <button type="button" aria-label="Remove category filter" onClick={() => setCat(null)}>
              <X size={12} />
            </button>
          </div>
        )}
        <div className="tx-groups scroll">
          {groups.length === 0 && <p className="empty">No transactions match your filters.</p>}
          {groups.map((g) => (
            <div key={g.key} className="tx-group">
              <h3>{g.label}</h3>
              <ul>
                {g.items.map((t) => {
                  row += 1
                  return (
                    <li key={t.id} style={{ '--i': Math.min(row, 12) }}>
                      <button
                        type="button"
                        className={`tx-item${t.id === selectedId ? ' is-active' : ''}`}
                        onClick={() => setSelectedId(t.id)}
                      >
                        <TxIcon tx={t} />
                        <span className="tx__meta">
                          <strong>{t.name}</strong>
                          <small>
                            {t.category} · {time(t.date)}
                          </small>
                        </span>
                        <span className={`tx__amount${t.amount > 0 ? ' is-in' : ''}`}>{signedMoney(t.amount)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="list-foot">
          Showing {list.length} transactions ·{' '}
          {money(list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0))} spent
        </p>
      </section>

      <Detail tx={selected} />
    </div>
  )
}
