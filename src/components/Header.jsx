import { useState } from 'react'
import { navItems, user } from '../data'
import { Bell, LogoMark, navIcons, Settings } from './icons'

export default function Header() {
  const [active, setActive] = useState('home')

  return (
    <header className="header">
      <a className="brand" href="#" aria-label="Novamint home">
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
              className={`nav__item${active === id ? ' is-active' : ''}`}
              aria-current={active === id ? 'page' : undefined}
              onClick={() => setActive(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="header__actions">
        <button type="button" className="round-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <button type="button" className="round-btn" aria-label="Settings">
          <Settings size={18} />
        </button>
        <img className="avatar" src={user.avatar} alt={user.name} />
      </div>
    </header>
  )
}
