import { Check, ChevronsUpDown, Delete, Plus, Search, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MastercardLogo, VisaMark } from '../components/icons'
import { TransactionIcon } from '../components/TransactionIcon'
import { contacts, contactsById } from '../data'
import { appendKey, KEYPAD_KEYS, keypadKeyFor } from '../lib/amount'
import { money, signedMoney, txDate } from '../lib/format'
import { useStore } from '../store/context'

const QUICK_AMOUNTS = [25, 50, 100, 250]
const NOTE_MAX_LENGTH = 40

const firstName = (contact) => contact.name.split(' ')[0]

const isTyping = () => ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)

/* ---------- Contacts ---------- */

function Contacts({ selectedId, onSelect }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const matches = contacts.filter((c) => `${c.name} ${c.handle}`.toLowerCase().includes(needle))

  return (
    <section className="card panel area-contacts">
      <div className="panel__head">
        <h2 className="panel__title">Contacts</h2>
        <span className="count-chip">{contacts.length}</span>
      </div>
      <label className="search">
        <Search size={15} />
        <input
          type="search"
          placeholder="Search people"
          aria-label="Search contacts"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <ul className="contact-list scroll">
        {matches.map((contact, i) => {
          const isSelected = selectedId === contact.id
          return (
            <li key={contact.id} style={{ '--i': i }}>
              <button
                type="button"
                className={isSelected ? 'is-active' : ''}
                aria-pressed={isSelected}
                onClick={() => onSelect(contact.id)}
              >
                <img src={contact.avatar} alt="" />
                <span>
                  <strong>{contact.name}</strong>
                  <small>{contact.handle}</small>
                </span>
                {isSelected && <Check size={16} className="contact-list__check" />}
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" className="dashed-btn">
        <Plus size={15} /> New contact
      </button>
    </section>
  )
}

/* ---------- Send money ---------- */

function CardChip({ card }) {
  return (
    <span className={`card-chip card-chip--${card.theme}`}>
      {card.brand === 'mastercard' ? <MastercardLogo height={12} /> : <VisaMark height={7} />}
    </span>
  )
}

function AmountDisplay({ amount }) {
  const [integer, decimals] = (amount || '0').split('.')
  return (
    // keyed by length so each keypress replays the pop animation
    <p className={`amount__value${amount ? '' : ' is-empty'}`} key={amount.length}>
      <span className="amount__currency">$</span>
      {Number(integer).toLocaleString('en-US')}
      {decimals !== undefined && <span className="amount__dec">.{decimals}</span>}
      <span className="amount__caret" />
    </p>
  )
}

function SuccessOverlay({ transfer, balance, onDone }) {
  return (
    <div className="send__done">
      <span className="done-check">
        <svg viewBox="0 0 52 52" width="72" height="72" aria-hidden="true">
          <circle cx="26" cy="26" r="24" />
          <path d="M15 27l7 7 15-16" />
        </svg>
      </span>
      <strong>{money(transfer.amount)} sent</strong>
      <p>
        {transfer.name} will receive it instantly.
        <br />
        New balance: {money(balance)}
      </p>
      <button type="button" className="pill-btn" onClick={onDone}>
        Done
      </button>
    </div>
  )
}

function SendMoney() {
  const { state, actions } = useStore()
  const [amount, setAmount] = useState('')
  const [cardIndex, setCardIndex] = useState(0)
  const [note, setNote] = useState('')
  const [completed, setCompleted] = useState(null)

  const card = state.cards[cardIndex]
  const contact = state.payeeId ? contactsById[state.payeeId] : null
  const value = Number(amount || 0)
  const exceedsBalance = value > card.balance
  const canSend = Boolean(contact) && value > 0 && !exceedsBalance && !card.frozen

  // Let the physical keyboard drive the keypad, unless a text field has focus.
  useEffect(() => {
    if (completed) return undefined
    const onKeyDown = (event) => {
      if (isTyping()) return
      const key = keypadKeyFor(event.key)
      if (key) setAmount((current) => appendKey(current, key))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [completed])

  const send = () => {
    if (!canSend) return
    actions.sendMoney({ contact, amount: value, note: note.trim() || undefined, cardId: card.id })
    setCompleted({ name: contact.name, amount: value })
  }

  const reset = () => {
    setCompleted(null)
    setAmount('')
    setNote('')
  }

  let hint = `Available ${money(card.balance)}`
  if (card.frozen) hint = 'This card is frozen'
  else if (exceedsBalance) hint = 'Exceeds available balance'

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
          title="Switch card"
          onClick={() => setCardIndex((i) => (i + 1) % state.cards.length)}
        >
          <CardChip card={card} />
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
            <strong>{contact ? firstName(contact) : 'Choose contact'}</strong>
          </span>
          {contact && (
            <button type="button" className="link-btn" onClick={() => actions.selectPayee(null)}>
              Change
            </button>
          )}
        </div>
      </div>

      <div className="amount" aria-live="polite">
        <AmountDisplay amount={amount} />
        <p className={`amount__hint${exceedsBalance ? ' is-error' : ''}`}>{hint}</p>
      </div>

      <div className="quick-amounts">
        {QUICK_AMOUNTS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={value === preset ? 'is-active' : ''}
            onClick={() => setAmount(String(preset))}
          >
            ${preset}
          </button>
        ))}
      </div>

      <div className="keypad">
        {KEYPAD_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key === 'del' ? 'Delete' : key}
            onClick={() => setAmount((current) => appendKey(current, key))}
          >
            {key === 'del' ? <Delete size={18} strokeWidth={1.7} /> : key}
          </button>
        ))}
      </div>

      <input
        className="note-input"
        placeholder="Add a note (optional)"
        aria-label="Note"
        value={note}
        maxLength={NOTE_MAX_LENGTH}
        onChange={(e) => setNote(e.target.value)}
      />

      <button type="button" className="send__btn" disabled={!canSend} onClick={send}>
        {contact ? `Send ${value ? money(value) : ''} to ${firstName(contact)}` : 'Choose who to pay'}
      </button>

      {completed && <SuccessOverlay transfer={completed} balance={state.balance} onDone={reset} />}
    </section>
  )
}

/* ---------- Bills ---------- */

function Bills() {
  const { state, actions } = useStore()
  const due = state.bills.reduce((sum, bill) => (bill.paid ? sum : sum + bill.amount), 0)

  return (
    <section className="card panel area-bills">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Upcoming bills</h2>
          <span className="panel__sub">{due ? `${money(due)} due this month` : 'All paid 🎉'}</span>
        </div>
      </div>
      <ul className="bill-list">
        {state.bills.map((bill, i) => (
          <li key={bill.id} style={{ '--i': i }} className={bill.paid ? 'is-paid' : ''}>
            <TransactionIcon item={bill} size={36} />
            <span className="tx__meta">
              <strong>{bill.name}</strong>
              <small>{bill.paid ? 'Paid' : `Due ${bill.due}`}</small>
            </span>
            <span className="bill-list__amount">{money(bill.amount)}</span>
            <button
              type="button"
              className={`mini-btn${bill.paid ? ' is-done' : ''}`}
              aria-label={bill.paid ? `${bill.name} paid` : `Pay ${bill.name}`}
              disabled={bill.paid}
              onClick={() => actions.payBill(bill.id)}
            >
              {bill.paid ? <Check size={14} /> : 'Pay'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Recent transfers ---------- */

const RECENT_TRANSFER_COUNT = 3

function RecentTransfers() {
  const { state } = useStore()
  const transfers = state.transactions.filter((tx) => tx.category === 'Transfer').slice(0, RECENT_TRANSFER_COUNT)

  return (
    <section className="card panel area-recent">
      <div className="panel__head">
        <h2 className="panel__title">Recent transfers</h2>
      </div>
      <ul className="mini-list">
        {transfers.map((tx, i) => (
          <li key={tx.id} style={{ '--i': i }}>
            <TransactionIcon item={tx} size={34} />
            <span className="mini-list__meta">
              <strong>{tx.name}</strong>
              <small>{txDate(tx.date)}</small>
            </span>
            <b className={tx.amount > 0 ? 'is-in' : ''}>{signedMoney(tx.amount)}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Payment() {
  const { state, actions } = useStore()
  return (
    <div className="grid grid--payment">
      <Contacts selectedId={state.payeeId} onSelect={actions.selectPayee} />
      <SendMoney />
      <Bills />
      <RecentTransfers />
    </div>
  )
}
