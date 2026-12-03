import { Nfc, Snowflake } from 'lucide-react'
import { useId } from 'react'
import { user } from '../data'
import { MastercardLogo, VisaMark } from './icons'
import { Money } from './Money'

function ChipIcon() {
  // each card renders its own chip, so the gradient id must be unique
  const gradientId = useId()
  return (
    <svg className="card-art__chip" width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe3c2" />
          <stop offset="1" stopColor="#b8a275" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="33" height="25" rx="5" fill={`url(#${gradientId})`} stroke="rgba(0,0,0,.25)" />
      <path d="M0 9h11v8H0M34 9H23v8h11M11 0v26M23 0v26M11 13h12" stroke="rgba(0,0,0,.28)" fill="none" />
    </svg>
  )
}

function BrandMark({ card }) {
  if (card.brand === 'mastercard') return <MastercardLogo height={24} />
  return <VisaMark height={17} color={card.theme === 'light' ? '#0b0d10' : '#fff'} />
}

/** A physical-looking bank card that flips to show its number and CVV. */
export function PaymentCard({ card, flipped = false, onClick, style, className = '' }) {
  const classes = ['card-art', `card-art--${card.theme}`, flipped && 'is-flipped', className].filter(Boolean).join(' ')

  return (
    <div className={classes} style={style}>
      <button type="button" className="card-art__inner" onClick={onClick} aria-label={`${card.label} •${card.last4}`}>
        <span className="card-art__face card-art__front">
          <span className="card-art__row">
            <BrandMark card={card} />
            <span className="card-art__label">{card.label}</span>
          </span>
          <span className="card-art__row card-art__mid">
            <ChipIcon />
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
            <span>{user.name}</span>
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
