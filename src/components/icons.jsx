import {
  siAirbnb,
  siApple,
  siChase,
  siMcdonalds,
  siNetflix,
  siNike,
  siShell,
  siSpotify,
  siStarbucks,
  siUber,
  siUbereats,
  siUpwork,
  siVisa,
  siYoutube,
  siZara,
} from 'simple-icons'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Svg({ size = 16, children, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...rest}>
      {children}
    </svg>
  )
}

export function LogoMark({ size = 24 }) {
  return (
    <Svg size={size}>
      <path
        d="M3.2 6.4c0-1.8 1.4-3.2 3.2-3.2h9.6c1.8 0 3.2 1.4 3.2 3.2v.4h.4c1.3 0 2.4 1.1 2.4 2.4v8.6c0 2.6-2.1 4.6-4.6 4.6H7.4c-2.3 0-4.2-1.9-4.2-4.2V6.4Z"
        fill="#fff"
      />
      <path
        d="M5.4 6.2 15.6 8.6l1.8 2.6"
        fill="none"
        stroke="#050302"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17.6 11.2v10" stroke="#050302" strokeWidth="1.2" />
      <circle cx="14.4" cy="15.6" r="1.5" fill="#050302" />
    </Svg>
  )
}

/* ---------- navigation ---------- */
const NAV_ICONS = {
  home: (p) => (
    <Svg {...p}>
      <path {...stroke} d="M4 10.2 12 4l8 6.2V18a2 2 0 0 1-2 2h-3.5v-5.5h-5V20H6a2 2 0 0 1-2-2v-7.8Z" />
    </Svg>
  ),
  analytics: (p) => (
    <Svg {...p}>
      <rect {...stroke} x="3.8" y="3.8" width="16.4" height="16.4" rx="4.5" />
      <path {...stroke} d="M9.4 15.6v-4.4M14.6 15.6V8.4" />
      <circle cx="9.4" cy="8.6" r="1" fill="currentColor" />
    </Svg>
  ),
  transactions: (p) => (
    <Svg {...p}>
      <path {...stroke} d="M4.5 9h15l-3.4-3.4M19.5 15h-15l3.4 3.4" />
    </Svg>
  ),
  payment: (p) => (
    <Svg {...p}>
      <path {...stroke} d="M14 4.5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-4.5" />
      <path {...stroke} d="M4 9.5h7M8 15.5h2M13 15.5h3M18.5 3.5v5M16 6h5" />
    </Svg>
  ),
  plan: (p) => (
    <Svg {...p}>
      <rect {...stroke} x="4" y="7.5" width="16" height="13" rx="4.5" />
      <path {...stroke} d="M8 7.5V5.2c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2v2.3" />
    </Svg>
  ),
  cards: (p) => (
    <Svg {...p}>
      <rect {...stroke} x="3.5" y="7" width="15" height="12" rx="2.8" />
      <path {...stroke} d="M7 4.5h10.5A3 3 0 0 1 20.5 7.5V14M3.5 11h15M7 15h3" />
    </Svg>
  ),
}

/* ---------- ui ---------- */
export const Bell = (p) => (
  <Svg {...p}>
    <path
      {...stroke}
      d="M6.5 16.5V10.8a5.5 5.5 0 1 1 11 0v5.7l1.5 1.5H5l1.5-1.5ZM10 20.2c.5.6 1.2.9 2 .9s1.5-.3 2-.9"
    />
  </Svg>
)

export const Settings = (p) => (
  <Svg {...p}>
    <path {...stroke} d="M4 8h9.5M18.5 16H20M4 16h9.5" />
    <circle {...stroke} cx="16.5" cy="8" r="2.4" />
    <circle {...stroke} cx="16" cy="16" r="2.4" />
  </Svg>
)

export const ArrowUpRight = (p) => (
  <Svg {...p}>
    <path {...stroke} strokeWidth="2" d="M8 16 16 8M9.5 8H16v6.5" />
  </Svg>
)

export const ChevronDown = (p) => (
  <Svg {...p}>
    <path {...stroke} strokeWidth="2" d="m7 10 5 5 5-5" />
  </Svg>
)

export const FilterLines = (p) => (
  <Svg {...p}>
    <path {...stroke} strokeWidth="2" d="M4 7h16M7 12h10M10 17h4" />
  </Svg>
)

export const SendCircle = (p) => (
  <Svg {...p}>
    <path {...stroke} strokeWidth="1.8" d="M20 12a8 8 0 1 1-8-8M14.5 9.5 20 4M15 4h5v5" />
  </Svg>
)

export const Caret = ({ dir = 'up', size = 6 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 10 10"
    aria-hidden="true"
    style={{ transform: dir === 'down' ? 'rotate(180deg)' : undefined }}
  >
    <path d="M5 1.5 9.3 8.5H.7Z" fill="currentColor" />
  </svg>
)

/* ---------- brands ---------- */
const brandPath = (icon) => (p) => (
  <Svg {...p}>
    <path d={icon.path} fill="currentColor" />
  </Svg>
)

const BRAND_ICONS = {
  adobe: (p) => (
    <Svg {...p}>
      <path
        fill="currentColor"
        d="M2.5 3h7.2L2.5 21V3ZM14.3 3h7.2v18L14.3 3ZM12 9.6 16.6 21h-3.1l-1.4-3.6H8.7L12 9.6Z"
      />
    </Svg>
  ),
  walmart: (p) => (
    <Svg {...p}>
      <g {...stroke} strokeWidth="2.4">
        {[90, 30, -30, -90, -150, 150].map((a) => {
          const r = (a * Math.PI) / 180
          const x1 = 12 + Math.cos(r) * 3.6
          const y1 = 12 - Math.sin(r) * 3.6
          const x2 = 12 + Math.cos(r) * 8.6
          const y2 = 12 - Math.sin(r) * 8.6
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} />
        })}
      </g>
    </Svg>
  ),
  apple: brandPath(siApple),
  paypal: (p) => (
    <Svg {...p}>
      <path
        {...stroke}
        strokeWidth="1.5"
        d="M5.2 19.5 7.9 3.8h6.2c2.7 0 4.1 1.6 3.6 4-.5 2.6-2.5 4-5.2 4H9.7l-1.2 7.7H5.2Z"
      />
      <path {...stroke} strokeWidth="1.5" d="M9.9 21.2h3.1l1-5.4h2.2c2.6 0 4.5-1.4 4.9-4 .3-1.6-.2-2.8-1.3-3.4" />
    </Svg>
  ),
  chase: brandPath(siChase),
  netflix: brandPath(siNetflix),
  spotify: brandPath(siSpotify),
  uber: brandPath(siUber),
  ubereats: brandPath(siUbereats),
  starbucks: brandPath(siStarbucks),
  shell: brandPath(siShell),
  zara: brandPath(siZara),
  airbnb: brandPath(siAirbnb),
  upwork: brandPath(siUpwork),
  mcdonalds: brandPath(siMcdonalds),
  nike: brandPath(siNike),
  youtube: brandPath(siYoutube),
}

/** Icon for a main-navigation entry (`home`, `analytics`, …). */
export function NavIcon({ name, ...props }) {
  const Icon = NAV_ICONS[name]
  return Icon ? <Icon {...props} /> : null
}

/** Merchant logo by key (`netflix`, `apple`, …). Renders nothing for unknown brands. */
export function BrandIcon({ name, ...props }) {
  const Icon = BRAND_ICONS[name]
  return Icon ? <Icon {...props} /> : null
}

export const MastercardLogo = ({ height = 22 }) => (
  <svg height={height} viewBox="0 0 38 24" aria-label="Mastercard" role="img">
    <circle cx="13" cy="12" r="10" fill="#eb001b" />
    <circle cx="25" cy="12" r="10" fill="#f79e1b" />
    <path d="M19 4a10 10 0 0 1 0 16 10 10 0 0 1 0-16Z" fill="#ff5f00" />
  </svg>
)

export const VisaMark = ({ height = 18, color = '#fff' }) => (
  <svg height={height} viewBox="0 8.12 24 7.76" aria-label="Visa" role="img">
    <path d={siVisa.path} fill={color} />
  </svg>
)
