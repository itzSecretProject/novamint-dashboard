import {
  ArrowLeftRight,
  Briefcase,
  Car,
  House,
  Landmark,
  Laptop,
  Plane,
  Receipt,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Store,
  Tv,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react'
import { categories, contactsById } from '../data'
import { BrandIcon } from './icons'

const CATEGORY_ICONS = {
  cart: ShoppingCart,
  food: Utensils,
  car: Car,
  shirt: Shirt,
  tv: Tv,
  laptop: Laptop,
  store: Store,
  plane: Plane,
  transfer: ArrowLeftRight,
  bank: Landmark,
  briefcase: Briefcase,
  receipt: Receipt,
  zap: Zap,
  wifi: Wifi,
  home: House,
  shield: ShieldCheck,
}

/** Line icon by key (`food`, `car`, …); falls back to a receipt. */
export function CategoryIcon({ name, size = 18 }) {
  const Icon = CATEGORY_ICONS[name] ?? Receipt
  return <Icon size={size} strokeWidth={1.7} />
}

/**
 * Rounded square shown next to a transaction or bill:
 * the contact's photo, the merchant logo, or the category icon.
 */
export function TransactionIcon({ item, size = 38 }) {
  const style = { width: size, height: size }
  const contact = item.contact && contactsById[item.contact]

  if (contact) {
    return (
      <span className="tx__icon tx__icon--avatar" style={style}>
        <img src={contact.avatar} alt="" />
      </span>
    )
  }

  const iconSize = Math.round(size * 0.52)
  return (
    <span className="tx__icon" style={style}>
      {item.brand ? (
        <BrandIcon name={item.brand} size={iconSize} />
      ) : (
        <CategoryIcon name={item.icon ?? categories[item.category]?.icon} size={iconSize - 1} />
      )}
    </span>
  )
}
