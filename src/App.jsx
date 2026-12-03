import { useEffect, useState } from 'react'
import Header from './components/Header'
import {
  Budget,
  GoalCard,
  QuickTransfer,
  SavingsCard,
  StatCard,
  TopSpending,
  TotalBalance,
  Transactions,
  VisaCard,
} from './components/Widgets'

// The dashboard is laid out at the mockup's native 1100px width and scaled
// to the viewport, so every proportion stays identical on any desktop size.
const BASE_WIDTH = 1100
const MOBILE_BREAKPOINT = 760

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

  return (
    <main className={`page${mobile ? ' is-mobile' : ''}`}>
      <div className="frame" style={mobile ? undefined : { zoom: scale }}>
        <Header />
        <div className="grid">
          <StatCard kind="income" />
          <StatCard kind="expense" />
          <TotalBalance />
          <Transactions />
          <TopSpending />
          <GoalCard />
          <SavingsCard />
          <Budget />
          <VisaCard />
          <QuickTransfer />
        </div>
      </div>
    </main>
  )
}
