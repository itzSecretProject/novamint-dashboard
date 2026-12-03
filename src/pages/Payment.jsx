import { Check, ChevronsUpDown, Delete, Plus, Search, UserRound } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { MastercardLogo, VisaMark } from '../components/icons'
import { TxIcon, getContact } from '../components/ui'
import { contacts } from '../data'
import { money, signedMoney, txDate } from '../lib/format'
import { useStore } from '../store'

/* ---------- amount entry ---------- */

function pushKey(amount, key) {
  if (key === 'del') return amount.slice(0, -1)
  if (key === '.') return amount.includes('.') ? amount : `${amount || '0'}.`
  const [int, dec] = amount.split('.')
  if (dec !== undefined && dec.length >= 2) return amount
  if (dec === undefined && int.length >= 6) return amount
  if (amount === '0') return key
  return amount + key
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del']

function Contacts({ selected, onSelect }) {
  const [q, setQ] = useState('')
  const list = contacts.filter((c) => `${c.name} ${c.handle}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="card panel area-contacts">
      <div className="panel__head">
        <h2 className="panel__title">Contacts</h2>
        <span className="count-chip">{contacts.length}</span>
      </div>
      <label className="search">
        <Search size={15} />
        <input type="search" placeholder="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <ul className="contact-list scroll">
        {list.map((c, i) => (
          <li key={c.id} style={{ '--i': i }}>
            <button
              type="button"
              className={selected === c.id ? 'is-active' : ''}
              onClick={() => onSelect(c.id)}
              aria-pressed={selected === c.id}
            >
              <img src={c.avatar} alt="" />
              <span>
                <strong>{c.name}</strong>
                <small>{c.handle}</small>
              </span>
              {selected === c.id && <Check size={16} className="contact-list__check" />}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="dashed-btn">
        <Plus size={15} /> New contact
      </button>
    </section>
  )
}

function SendMoney({ payee, onPayee }) {
  const { state, act } = useStore()
  const [amount, setAmount] = useState('')
  const [cardIdx, setCardIdx] = useState(0)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(null)

  const card = state.cards[cardIdx]
  const contact = payee && getContact(payee)
  const value = Number(amount || 0)
  const tooMuch = value > card.balance
  const canSend = contact && value > 0 && !tooMuch && !card.frozen

  const press = useCallback((k) => setAmount((a) => pushKey(a, k)), [])

  // Physical keyboard support for the keypad
  useEffect(() => {
    const onKey = (e) => {
      if (sent || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return
      if (/^\d$/.test(e.key)) press(e.key)
      else if (e.key === '.' || e.key === ',') press('.')
      else if (e.key === 'Backspace') press('del')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press, sent])

  const send = () => {
    if (!canSend) return
    act('send', { contact, amount: value, note: note.trim() || undefined, cardId: card.id })
    setSent({ name: contact.name, amount: value })
  }

  const reset = () => {
    setSent(null)
    setAmount('')
    setNote('')
  }

  const [int, dec] = (amount || '0').split('.')

  return (
    <section className="card panel area-send send">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Send money</h2>
          <span className="panel__sub">Instant transfer · no fees</span>
        </div>
      </div>

      <div className="send__route">
        <button
          type="button"
          className="route-box"
          onClick={() => setCardIdx((i) => (i + 1) % state.cards.length)}
          title="Switch card"
        >
          <span className={`card-chip card-chip--${card.theme}`}>
            {card.brand === 'mastercard' ? <MastercardLogo height={12} /> : <VisaMark height={7} />}
          </span>
          <span className="route-box__text">
            <small>From</small>
            <strong>•{card.last4}</strong>
          </span>
          <ChevronsUpDown size={14} className="route-box__chev" />
        </button>
        <div className="route-box">
          {contact ? (
            <img src={contact.avatar} alt="" className="route-box__avatar" />
          ) : (
            <span className="route-box__avatar route-box__avatar--empty">
              <UserRound size={16} />
            </span>
          )}
          <span className="route-box__text">
            <small>To</small>
            <strong>{contact ? contact.name.split(' ')[0] : 'Choose contact'}</strong>
          </span>
          {contact && (
            <button type="button" className="link-btn" onClick={() => onPayee(null)}>
              Change
            </button>
          )}
        </div>
      </div>

      <div className="amount" aria-live="polite">
        <p className={`amount__value${amount ? '' : ' is-empty'}`} key={amount.length}>
          <span className="amount__currency">$</span>
          {Number(int).toLocaleString('en-US')}
          {dec !== undefined && <span className="amount__dec">.{dec}</span>}
          <span className="amount__caret" />
        </p>
        <p className={`amount__hint${tooMuch ? ' is-error' : ''}`}>
          {card.frozen
            ? 'This card is frozen'
            : tooMuch
              ? 'Exceeds available balance'
              : `Available ${money(card.balance)}`}
        </p>
      </div>

      <div className="quick-amounts">
        {[25, 50, 100, 250].map((v) => (
          <button key={v} type="button" onClick={() => setAmount(String(v))} className={value === v ? 'is-active' : ''}>
            ${v}
          </button>
        ))}
      </div>

      <div className="keypad">
        {KEYS.map((k) => (
          <button key={k} type="button" onClick={() => press(k)} aria-label={k === 'del' ? 'Delete' : k}>
            {k === 'del' ? <Delete size={18} strokeWidth={1.7} /> : k}
          </button>
        ))}
      </div>

      <input
        className="note-input"
        placeholder="Add a note (optional)"
        value={note}
        maxLength={40}
        onChange={(e) => setNote(e.target.value)}
      />

      <button type="button" className="send__btn" disabled={!canSend} onClick={send}>
        {contact ? `Send ${value ? money(value) : ''} to ${contact.name.split(' ')[0]}` : 'Choose who to pay'}
      </button>

      {sent && (
        <div className="send__done">
          <span className="done-check">
            <svg viewBox="0 0 52 52" width="72" height="72" aria-hidden="true">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27l7 7 15-16" />
            </svg>
          </span>
          <strong>{money(sent.amount)} sent</strong>
          <p>
            {sent.name} will receive it instantly.
            <br />
            New balance: {money(state.balance)}
          </p>
          <button type="button" className="pill-btn" onClick={reset}>
            Done
          </button>
        </div>
      )}
    </section>
  )
}

function Bills() {
  const { state, act } = useStore()
  const due = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0)
  return (
    <section className="card panel area-bills">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Upcoming bills</h2>
          <span className="panel__sub">{due ? `${money(due)} due this month` : 'All paid 🎉'}</span>
        </div>
      </div>
      <ul className="bill-list">
        {state.bills.map((b, i) => (
          <li key={b.id} style={{ '--i': i }} className={b.paid ? 'is-paid' : ''}>
            <TxIcon tx={b} size={36} />
            <span className="tx__meta">
              <strong>{b.name}</strong>
              <small>{b.paid ? 'Paid' : `Due ${b.due}`}</small>
            </span>
            <span className="bill-list__amount">{money(b.amount)}</span>
            <button
              type="button"
              className={`mini-btn${b.paid ? ' is-done' : ''}`}
              disabled={b.paid}
              onClick={() => act('payBill', { id: b.id })}
            >
              {b.paid ? <Check size={14} /> : 'Pay'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function RecentTransfers() {
  const { state } = useStore()
  const list = state.transactions.filter((t) => t.category === 'Transfer').slice(0, 3)
  return (
    <section className="card panel area-recent">
      <div className="panel__head">
        <h2 className="panel__title">Recent transfers</h2>
      </div>
      <ul className="mini-list">
        {list.map((t, i) => (
          <li key={t.id} style={{ '--i': i }}>
            <TxIcon tx={t} size={34} />
            <span className="mini-list__meta">
              <strong>{t.name}</strong>
              <small>{txDate(t.date)}</small>
            </span>
            <b className={t.amount > 0 ? 'is-in' : ''}>{signedMoney(t.amount)}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Payment() {
  const { state, act } = useStore()
  const [payee, setPayee] = useState(state.payee ?? contacts[0].id)
  const choose = (id) => {
    setPayee(id)
    act('setPayee', { id })
  }
  return (
    <div className="grid grid--payment">
      <Contacts selected={payee} onSelect={choose} />
      <SendMoney payee={payee} onPayee={choose} />
      <Bills />
      <RecentTransfers />
    </div>
  )
}
