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
import { useState } from 'react'
import { MastercardLogo, VisaMark } from '../components/icons'
import { CountUp, Money, Toggle, TxIcon } from '../components/ui'
import { money, pct, signedMoney, txDate } from '../lib/format'
import { navigate, useCountUp } from '../lib/hooks'
import { useStore } from '../store'

function Chip() {
  return (
    <svg className="card-art__chip" width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
      <rect x="0.5" y="0.5" width="33" height="25" rx="5" fill="url(#chipg)" stroke="rgba(0,0,0,.25)" />
      <path d="M0 9h11v8H0M34 9H23v8h11M11 0v26M23 0v26M11 13h12" stroke="rgba(0,0,0,.28)" fill="none" />
      <defs>
        <linearGradient id="chipg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe3c2" />
          <stop offset="1" stopColor="#b8a275" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function CardArt({ card, flipped, onClick, style, className = '' }) {
  const dark = card.theme === 'light' ? '#0b0d10' : '#fff'
  return (
    <div className={`card-art card-art--${card.theme} ${flipped ? 'is-flipped' : ''} ${className}`} style={style}>
      <button type="button" className="card-art__inner" onClick={onClick} aria-label={`${card.label} •${card.last4}`}>
        <span className="card-art__face card-art__front">
          <span className="card-art__row">
            {card.brand === 'mastercard' ? <MastercardLogo height={24} /> : <VisaMark height={17} color={dark} />}
            <span className="card-art__label">{card.label}</span>
          </span>
          <span className="card-art__row card-art__mid">
            <Chip />
            <Nfc size={20} strokeWidth={1.6} />
          </span>
          <Money value={card.balance} className="money--flow card-art__balance" as="span" />
          <span className="card-art__row card-art__bottom">
            <span>•••• {card.last4}</span>
            <span>{card.expiry}</span>
          </span>
        </span>
        <span className="card-art__face card-art__back">
          <span className="card-art__stripe" />
          <span className="card-art__sig">
            <span>Emma Wilson</span>
            <b>{card.cvv}</b>
          </span>
          <span className="card-art__number">{card.number}</span>
          <span className="card-art__row card-art__bottom">
            <span>Valid thru {card.expiry}</span>
            <span>CVV {card.cvv}</span>
          </span>
        </span>
        {card.frozen && (
          <span className="card-art__frozen">
            <Snowflake size={22} /> Frozen
          </span>
        )}
      </button>
    </div>
  )
}

function Showcase({ active, setActive }) {
  const { state, act } = useStore()
  const [flipped, setFlipped] = useState(false)
  const [copied, setCopied] = useState(false)
  const cards = state.cards
  const card = cards[active]

  const go = (i) => {
    setFlipped(false)
    setActive((i + cards.length) % cards.length)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(card.number.replace(/\s/g, ''))
    } catch {
      /* clipboard may be blocked; still show feedback */
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const actions = [
    {
      id: 'freeze',
      icon: Snowflake,
      label: card.frozen ? 'Unfreeze' : 'Freeze',
      on: card.frozen,
      run: () => act('freeze', { id: card.id }),
    },
    {
      id: 'details',
      icon: Eye,
      label: flipped ? 'Hide details' : 'Details',
      on: flipped,
      run: () => setFlipped((f) => !f),
    },
    { id: 'copy', icon: Copy, label: copied ? 'Copied!' : 'Copy number', on: copied, run: copy },
    { id: 'pay', icon: Send, label: 'Send money', run: () => navigate('payment') },
  ]

  return (
    <section className="card panel area-show showcase">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">My cards</h2>
          <span className="panel__sub">
            {cards.length} cards · total {money(cards.reduce((s, c) => s + c.balance, 0))}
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
          onClick={() => go(active - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        {cards.map((c, i) => {
          let off = i - active
          if (off > cards.length / 2) off -= cards.length
          if (off < -cards.length / 2) off += cards.length
          return (
            <CardArt
              key={c.id}
              card={c}
              flipped={i === active && flipped}
              className={off === 0 ? 'is-active' : ''}
              style={{
                transform: `translateX(calc(-50% + ${off * 64}%)) scale(${1 - Math.abs(off) * 0.16})`,
                zIndex: 10 - Math.abs(off),
                opacity: Math.abs(off) > 1 ? 0 : 1 - Math.abs(off) * 0.45,
              }}
              onClick={() => (off === 0 ? setFlipped((f) => !f) : go(i))}
            />
          )
        })}
        <button type="button" className="carousel__nav is-next" aria-label="Next card" onClick={() => go(active + 1)}>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="dots">
        {cards.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className={i === active ? 'is-active' : ''}
            aria-label={`Show ${c.label}`}
            onClick={() => go(i)}
          />
        ))}
      </div>

      <div className="card-actions">
        {actions.map(({ id, icon: Icon, label, on, run }) => (
          <button key={id} type="button" className={on ? 'is-on' : ''} onClick={run}>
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

function Ring({ value, max }) {
  const p = Math.min(1, value / max)
  const shown = useCountUp(p)
  const r = 58
  const c = 2 * Math.PI * r
  return (
    <svg className="ring" width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
      <circle cx="75" cy="75" r={r} className="ring__track" />
      <circle
        cx="75"
        cy="75"
        r={r}
        className="ring__value"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - shown)}
        stroke={p > 0.85 ? '#ec8bec' : '#bfe1fb'}
      />
    </svg>
  )
}

function Limit({ card }) {
  const { act } = useStore()
  return (
    <section className="card panel area-limit">
      <div className="panel__head">
        <h2 className="panel__title">Monthly limit</h2>
      </div>
      <div className="limit__ring">
        <Ring value={card.spent} max={card.limit} />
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
        min={500}
        max={10000}
        step={100}
        value={card.limit}
        aria-label="Monthly limit"
        onChange={(e) => act('cardLimit', { id: card.id, limit: Number(e.target.value) })}
      />
    </section>
  )
}

const SETTINGS = [
  { key: 'online', label: 'Online payments', hint: 'Shops and subscriptions', icon: ShoppingBag },
  { key: 'contactless', label: 'Contactless', hint: 'Tap to pay in stores', icon: Nfc },
  { key: 'atm', label: 'ATM withdrawals', hint: 'Cash from any ATM', icon: Landmark },
  { key: 'international', label: 'International', hint: 'Payments abroad', icon: Globe },
]

function Settings({ card }) {
  const { act } = useStore()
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
        {SETTINGS.map(({ key, label, hint, icon: Icon }, i) => (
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
              onChange={() => act('cardSetting', { id: card.id, key })}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Activity({ card }) {
  const { state } = useStore()
  const list = state.transactions.filter((t) => t.card === card.id)
  const spent = list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0)
  return (
    <section className="card panel area-activity">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Card activity</h2>
          <span className="panel__sub">
            •{card.last4} · {money(spent)} spent
          </span>
        </div>
      </div>
      <ul className="mini-list scroll" key={card.id}>
        {list.map((t, i) => (
          <li key={t.id} style={{ '--i': Math.min(i, 10) }}>
            <TxIcon tx={t} size={36} />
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

export default function Cards() {
  const { state } = useStore()
  const [active, setActive] = useState(0)
  const card = state.cards[active]
  return (
    <div className="grid grid--cards">
      <Showcase active={active} setActive={setActive} />
      <Limit card={card} />
      <Settings card={card} />
      <Activity card={card} />
    </div>
  )
}
