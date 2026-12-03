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
import { navigate } from '../lib/hooks'
import { useStore } from '../store/context'
import { Bell, LogoMark, NavIcon, Settings } from './icons'
import { Popover } from './Popover'

const NOTIFICATION_ICONS = { in: ArrowDownLeft, alert: TriangleAlert, bill: Receipt, goal: PiggyBank }

function Notifications({ notifications, onMarkAllRead }) {
  const hasUnread = notifications.some((n) => !n.read)
  return (
    <>
      <div className="popover__head">
        <strong>Notifications</strong>
        <button type="button" className="link-btn" onClick={onMarkAllRead} disabled={!hasUnread}>
          Mark all as read
        </button>
      </div>
      <ul className="notes">
        {notifications.map((n) => {
          const Icon = NOTIFICATION_ICONS[n.icon] ?? BellIcon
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
    </>
  )
}

export default function Header({ route }) {
  const { state, actions } = useStore()
  const [openMenu, setOpenMenu] = useState(null)
  const close = useCallback(() => setOpenMenu(null), [])
  const toggle = (name) => setOpenMenu((current) => (current === name ? null : name))
  const unread = state.notifications.filter((n) => !n.read).length

  return (
    <header className="header">
      <a className="brand" href="#/" aria-label="Novamint home">
        <LogoMark size={26} />
        <span>Novamint</span>
      </a>

      <nav className="nav" aria-label="Main">
        {navItems.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className={`nav__item${route === id ? ' is-active' : ''}`}
            aria-current={route === id ? 'page' : undefined}
            onClick={() => navigate(id)}
          >
            <NavIcon name={icon} size={16} />
            {label}
          </button>
        ))}
      </nav>

      <div className="header__actions">
        <Popover
          open={openMenu === 'notifications'}
          onClose={close}
          label="Notifications"
          className="popover--notes"
          trigger={
            <button
              type="button"
              className={`round-btn${openMenu === 'notifications' ? ' is-open' : ''}`}
              aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
              aria-expanded={openMenu === 'notifications'}
              onClick={() => toggle('notifications')}
            >
              <Bell size={18} />
              {unread > 0 && <span className="round-btn__dot" />}
            </button>
          }
        >
          <Notifications notifications={state.notifications} onMarkAllRead={actions.markNotificationsRead} />
        </Popover>

        <Popover
          open={openMenu === 'settings'}
          onClose={close}
          label="Settings"
          className="popover--menu"
          trigger={
            <button
              type="button"
              className={`round-btn${openMenu === 'settings' ? ' is-open' : ''}`}
              aria-label="Settings"
              aria-expanded={openMenu === 'settings'}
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
          open={openMenu === 'profile'}
          onClose={close}
          label="Profile"
          className="popover--menu"
          trigger={
            <button
              type="button"
              className="avatar-btn"
              aria-label="Profile"
              aria-expanded={openMenu === 'profile'}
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
