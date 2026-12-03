import {
  ArrowDownLeft,
  Bell as BellIcon,
  Globe,
  LogOut,
  Moon,
  PiggyBank,
  Receipt,
  TriangleAlert,
  User,
} from 'lucide-react'
import { useCallback, useState } from 'react'
import { navItems, user } from '../data'
import { navigate, useDismiss } from '../lib/hooks'
import { useStore } from '../store'
import { Bell, LogoMark, navIcons, Settings } from './icons'

const noteIcons = { in: ArrowDownLeft, alert: TriangleAlert, bill: Receipt, goal: PiggyBank }

function Popover({ id, open, setOpen, button, children, className = '' }) {
  const close = useCallback(() => setOpen(null), [setOpen])
  const ref = useDismiss(open, close)
  return (
    <div className="popover-anchor" ref={ref}>
      {button}
      {open && (
        <div className={`popover ${className}`} id={id} role="dialog">
          {children}
        </div>
      )}
    </div>
  )
}

export default function Header({ route }) {
  const { state, act } = useStore()
  const [open, setOpen] = useState(null)
  const unread = state.notifications.filter((n) => !n.read).length
  const toggle = (name) => setOpen((o) => (o === name ? null : name))

  return (
    <header className="header">
      <a className="brand" href="#/" aria-label="Novamint home">
        <LogoMark size={26} />
        <span>Novamint</span>
      </a>

      <nav className="nav" aria-label="Main">
        {navItems.map(({ id, label, icon }) => {
          const Icon = navIcons[icon]
          return (
            <button
              key={id}
              type="button"
              className={`nav__item${route === id ? ' is-active' : ''}`}
              aria-current={route === id ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="header__actions">
        <Popover
          id="notifications"
          open={open === 'notes'}
          setOpen={setOpen}
          className="popover--notes"
          button={
            <button
              type="button"
              className={`round-btn${open === 'notes' ? ' is-open' : ''}`}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              aria-expanded={open === 'notes'}
              onClick={() => toggle('notes')}
            >
              <Bell size={18} />
              {unread > 0 && <span className="round-btn__dot" />}
            </button>
          }
        >
          <div className="popover__head">
            <strong>Notifications</strong>
            <button type="button" className="link-btn" onClick={() => act('readAll')} disabled={!unread}>
              Mark all as read
            </button>
          </div>
          <ul className="notes">
            {state.notifications.map((n) => {
              const Icon = noteIcons[n.icon] ?? BellIcon
              return (
                <li key={n.id} className={n.read ? '' : 'is-unread'}>
                  <span className="notes__icon">
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                  <span className="notes__text">
                    <strong>{n.title}</strong>
                    <small>{n.body}</small>
                  </span>
                  <time>{n.time}</time>
                </li>
              )
            })}
          </ul>
        </Popover>

        <Popover
          id="settings"
          open={open === 'settings'}
          setOpen={setOpen}
          className="popover--menu"
          button={
            <button
              type="button"
              className={`round-btn${open === 'settings' ? ' is-open' : ''}`}
              aria-label="Settings"
              aria-expanded={open === 'settings'}
              onClick={() => toggle('settings')}
            >
              <Settings size={18} />
            </button>
          }
        >
          <ul className="menu">
            <li>
              <Moon size={16} /> Theme <span>Dark</span>
            </li>
            <li>
              <Globe size={16} /> Currency <span>USD</span>
            </li>
            <li>
              <BellIcon size={16} /> Alerts <span>On</span>
            </li>
          </ul>
        </Popover>

        <Popover
          id="profile"
          open={open === 'profile'}
          setOpen={setOpen}
          className="popover--menu"
          button={
            <button
              type="button"
              className="avatar-btn"
              aria-label="Profile"
              aria-expanded={open === 'profile'}
              onClick={() => toggle('profile')}
            >
              <img className="avatar" src={user.avatar} alt={user.name} />
            </button>
          }
        >
          <div className="profile">
            <img src={user.avatar} alt="" />
            <span>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <ul className="menu">
            <li>
              <User size={16} /> Account
            </li>
            <li>
              <LogOut size={16} /> Sign out
            </li>
          </ul>
        </Popover>
      </div>
    </header>
  )
}
