import { useEffect, useState } from 'react'
import Header from './components/Header'
import { Toast } from './components/Toast'
import { useHashRoute } from './lib/hooks'
import Analytics from './pages/Analytics'
import Cards from './pages/Cards'
import Home from './pages/Home'
import Payment from './pages/Payment'
import Plan from './pages/Plan'
import Transactions from './pages/Transactions'
import { StoreProvider } from './store/StoreProvider'

// The dashboard is laid out at the mockup's native 1100px width and scaled
// to the viewport, so every proportion stays identical on any desktop size.
const BASE_WIDTH = 1100
const MOBILE_BREAKPOINT = 760

const pages = {
  home: Home,
  analytics: Analytics,
  transactions: Transactions,
  payment: Payment,
  plan: Plan,
  cards: Cards,
}

function useLayout() {
  const get = () => {
    const w = window.innerWidth
    if (w < MOBILE_BREAKPOINT) return { mobile: true, scale: 1 }
    const pad = w < 1200 ? 24 : 48
    return { mobile: false, scale: Math.min(1.45, (w - pad * 2) / BASE_WIDTH) }
  }
  const [layout, setLayout] = useState(get)
  useEffect(() => {
    const onResize = () => setLayout(get())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return layout
}

export default function App() {
  const { mobile, scale } = useLayout()
  const route = useHashRoute()
  const Page = pages[route]

  return (
    <StoreProvider>
      <main className={`page${mobile ? ' is-mobile' : ''}`}>
        <div className="frame" style={mobile ? undefined : { zoom: scale }}>
          <Header route={route} />
          <Page key={route} />
        </div>
        <Toast />
      </main>
    </StoreProvider>
  )
}
