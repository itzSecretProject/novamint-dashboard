import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Globe,
  Landmark,
  Nfc,
  Plus,
  Send,
  ShoppingBag,
  Snowflake,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Toggle } from '../components/controls'
import { CountUp } from '../components/Money'
import { PaymentCard } from '../components/PaymentCard'
import { TransactionIcon } from '../components/TransactionIcon'
import { palette } from '../data'
import { money, pct, signedMoney, txDate } from '../lib/format'
import { navigate, useCountUp } from '../lib/hooks'
import { sumSpending } from '../lib/transactions'
import { useStore } from '../store/context'

const COPIED_FEEDBACK_MS = 1500
const LIMIT_WARN_RATIO = 0.85
const LIMIT_RANGE = { min: 500, max: 10000, step: 100 }
const MAX_STAGGER = 10

const CARD_SETTINGS = [
  { key: 'online', label: 'Online payments', hint: 'Shops and subscriptions', icon: ShoppingBag },
  { key: 'contactless', label: 'Contactless', hint: 'Tap to pay in stores', icon: Nfc },
  { key: 'atm', label: 'ATM withdrawals', hint: 'Cash from any ATM', icon: Landmark },
  { key: 'international', label: 'International', hint: 'Payments abroad', icon: Globe },
]

/** Signed distance from the active card, wrapping so the carousel loops. */
function carouselOffset(index, active, count) {
  let offset = index - active
  if (offset > count / 2) offset -= count
  if (offset < -count / 2) offset += count
  return offset
}

function carouselStyle(offset) {
  const distance = Math.abs(offset)
  return {
    transform: `translateX(calc(-50% + ${offset * 64}%)) scale(${1 - distance * 0.16})`,
    zIndex: 10 - distance,
    opacity: distance > 1 ? 0 : 1 - distance * 0.45,
  }
}

/* ---------- Showcase ---------- */

function useCopyFeedback() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access can be denied (e.g. insecure context); the feedback still helps.
    }
    setCopied(true)
  }

  return [copied, copy]
}

function Showcase({ activeIndex, onActiveIndexChange }) {
  const { state, actions } = useStore()
  const [flipped, setFlipped] = useState(false)
  const [copied, copy] = useCopyFeedback()
  const { cards } = state
  const card = cards[activeIndex]
  const totalBalance = cards.reduce((sum, c) => sum + c.balance, 0)

  const showCard = (index) => {
    setFlipped(false)
    onActiveIndexChange((index + cards.length) % cards.length)
  }

  const quickActions = [
    {
      id: 'freeze',
      icon: Snowflake,
      label: card.frozen ? 'Unfreeze' : 'Freeze',
      isOn: card.frozen,
      run: () => actions.toggleCardFrozen(card.id),
    },
    {
      id: 'details',
      icon: Eye,
      label: flipped ? 'Hide details' : 'Details',
      isOn: flipped,
      run: () => setFlipped((f) => !f),
    },
    {
      id: 'copy',
      icon: Copy,
      label: copied ? 'Copied!' : 'Copy number',
      isOn: copied,
      run: () => copy(card.number.replace(/\s/g, '')),
    },
    { id: 'pay', icon: Send, label: 'Send money', run: () => navigate('payment') },
  ]

  return (
    <section className="card panel area-show showcase">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">My cards</h2>
          <span className="panel__sub">
            {cards.length} cards · total {money(totalBalance)}
          </span>
        </div>
        <button type="button" className="pill-btn pill-btn--dark">
          <Plus size={15} /> Add card
        </button>
      </div>

      <div className="carousel">
        <button
          type="button"
          className="carousel__nav is-prev"
          aria-label="Previous card"
          onClick={() => showCard(activeIndex - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        {cards.map((c, i) => {
          const offset = carouselOffset(i, activeIndex, cards.length)
          const isActive = offset === 0
          return (
            <PaymentCard
              key={c.id}
              card={c}
              flipped={isActive && flipped}
              className={isActive ? 'is-active' : ''}
              style={carouselStyle(offset)}
              onClick={() => (isActive ? setFlipped((f) => !f) : showCard(i))}
            />
          )
        })}
        <button
          type="button"
          className="carousel__nav is-next"
          aria-label="Next card"
          onClick={() => showCard(activeIndex + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="dots">
        {cards.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className={i === activeIndex ? 'is-active' : ''}
            aria-label={`Show ${c.label}`}
            aria-current={i === activeIndex}
            onClick={() => showCard(i)}
          />
        ))}
      </div>

      <div className="card-actions">
        {quickActions.map(({ id, icon: Icon, label, isOn, run }) => (
          <button key={id} type="button" className={isOn ? 'is-on' : ''} onClick={run}>
            <span>
              <Icon size={17} strokeWidth={1.7} />
            </span>
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

/* ---------- Monthly limit ---------- */

const RING_RADIUS = 58
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function LimitRing({ value, max }) {
  const ratio = Math.min(1, value / max)
  const shown = useCountUp(ratio)
  return (
    <svg className="ring" width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
      <circle cx="75" cy="75" r={RING_RADIUS} className="ring__track" />
      <circle
        cx="75"
        cy="75"
        r={RING_RADIUS}
        className="ring__value"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE * (1 - shown)}
        stroke={ratio > LIMIT_WARN_RATIO ? palette.pink : palette.blue}
      />
    </svg>
  )
}

function MonthlyLimit({ card }) {
  const { actions } = useStore()
  return (
    <section className="card panel area-limit">
      <div className="panel__head">
        <h2 className="panel__title">Monthly limit</h2>
      </div>
      <div className="limit__ring">
        <LimitRing value={card.spent} max={card.limit} />
        <span className="limit__center">
          <b>
            <CountUp value={pct(card.spent, card.limit)} suffix="%" />
          </b>
          <small>used</small>
        </span>
      </div>
      <p className="limit__text">
        {money(card.spent, { decimals: 0 })} <span>of {money(card.limit, { decimals: 0 })}</span>
      </p>
      <input
        type="range"
        className="range"
        {...LIMIT_RANGE}
        value={card.limit}
        aria-label="Monthly limit"
        onChange={(e) => actions.setCardLimit(card.id, Number(e.target.value))}
      />
    </section>
  )
}

/* ---------- Settings ---------- */

function CardSettings({ card }) {
  const { actions } = useStore()
  return (
    <section className="card panel area-settings">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Card settings</h2>
          <span className="panel__sub">
            {card.label} •{card.last4}
          </span>
        </div>
      </div>
      <ul className="settings-list">
        {CARD_SETTINGS.map(({ key, label, hint, icon: Icon }, i) => (
          <li key={key} style={{ '--i': i }}>
            <span className="settings-list__icon">
              <Icon size={16} strokeWidth={1.7} />
            </span>
            <span className="settings-list__text">
              <strong>{label}</strong>
              <small>{hint}</small>
            </span>
            <Toggle
              checked={card.settings[key]}
              label={label}
              onChange={() => actions.toggleCardSetting(card.id, key)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Activity ---------- */

function CardActivity({ card }) {
  const { state } = useStore()
  const activity = state.transactions.filter((tx) => tx.card === card.id)

  return (
    <section className="card panel area-activity">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Card activity</h2>
          <span className="panel__sub">
            •{card.last4} · {money(sumSpending(activity))} spent
          </span>
        </div>
      </div>
      <ul className="mini-list scroll" key={card.id}>
        {activity.map((tx, i) => (
          <li key={tx.id} style={{ '--i': Math.min(i, MAX_STAGGER) }}>
            <TransactionIcon item={tx} size={36} />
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

export default function Cards() {
  const { state } = useStore()
  const [activeIndex, setActiveIndex] = useState(0)
  const card = state.cards[activeIndex]

  return (
    <div className="grid grid--cards">
      <Showcase activeIndex={activeIndex} onActiveIndexChange={setActiveIndex} />
      <MonthlyLimit card={card} />
      <CardSettings card={card} />
      <CardActivity card={card} />
    </div>
  )
}
