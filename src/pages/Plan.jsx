import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LineChart, Progress } from '../components/charts'
import { CountUp, Glyph, Money } from '../components/ui'
import { palette } from '../data'
import { money, pct } from '../lib/format'
import { useStore } from '../store'

function GoalTile({ goal, index }) {
  const { act } = useStore()
  const p = pct(goal.current, goal.target)
  const done = goal.current >= goal.target
  return (
    <section className="card goal-tile" style={{ '--i': index }}>
      <div className="goal__fill" style={{ width: `${(goal.current / goal.target) * 100}%` }} />
      <div className="goal-tile__head">
        <span className="goal-tile__icon">
          <Glyph name={goal.icon} size={16} />
        </span>
        <span className="goal-tile__name">
          <strong>{goal.name}</strong>
          <small>by {goal.due}</small>
        </span>
        <button
          type="button"
          className="arrow-btn is-static"
          aria-label={`Add $100 to ${goal.name}`}
          title="Add $100"
          disabled={done}
          onClick={() => act('contribute', { id: goal.id, amount: 100 })}
        >
          <Plus size={15} />
        </button>
      </div>
      <div className="goal-tile__foot">
        <p className="money money--flow">
          <CountUp value={goal.current} prefix="$" />
          <span className="goal__target">/${goal.target.toLocaleString('en-US')}</span>
        </p>
        <span className="pill-badge is-static">{done ? 'Done' : `${p}%`}</span>
      </div>
    </section>
  )
}

function Budgets() {
  const { state, act } = useStore()
  const spent = state.budgets.reduce((s, b) => s + b.spent, 0)
  const limit = state.budgets.reduce((s, b) => s + b.limit, 0)
  return (
    <section className="card panel area-budgets">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Monthly budgets</h2>
          <span className="panel__sub">
            {money(spent)} of {money(limit, { decimals: 0 })} · drag a slider to change a limit
          </span>
        </div>
        <span className="pill-badge is-static">{pct(spent, limit)}% used</span>
      </div>
      <ul className="budget-list scroll">
        {state.budgets.map((b, i) => {
          const p = pct(b.spent, b.limit)
          const warn = p >= 85
          return (
            <li key={b.id} style={{ '--i': i }}>
              <span className="budget-list__icon" style={{ color: b.color }}>
                <Glyph name={b.icon} size={16} />
              </span>
              <div className="budget-list__body">
                <div className="budget-list__top">
                  <strong>{b.name}</strong>
                  <span className={warn ? 'is-warn' : ''}>
                    {money(b.spent)} <small>/ {money(b.limit, { decimals: 0 })}</small>
                  </span>
                </div>
                <Progress value={b.spent} max={b.limit} color={warn ? palette.pink : b.color} />
                <input
                  type="range"
                  className="range"
                  min={50}
                  max={1000}
                  step={10}
                  value={b.limit}
                  aria-label={`${b.name} limit`}
                  onChange={(e) => act('setBudget', { id: b.id, limit: Number(e.target.value) })}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function Projection() {
  const { state } = useStore()
  const [monthly, setMonthly] = useState(500)
  const saved = state.goals.reduce((s, g) => s + g.current, 0)
  const data = useMemo(
    () =>
      MONTHS.map((m, i) => ({
        m,
        // 4% yearly interest, compounded monthly
        plan: (saved + monthly * i) * (1 + 0.04 / 12) ** i,
        base: saved + 250 * i,
      })),
    [saved, monthly],
  )
  const end = data[data.length - 1].plan

  return (
    <section className="card panel area-projection">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Savings projection</h2>
          <span className="panel__sub">Next 12 months · 4% APY</span>
        </div>
        <span className="key">
          <i style={{ background: palette.blue }} /> Your plan
        </span>
        <span className="key">
          <i style={{ background: '#6b6866' }} /> Minimum
        </span>
      </div>
      <div className="projection__summary">
        <Money value={end} className="money--flow projection__value" cents={false} />
        <span className="chip-light">+{money(end - saved, { decimals: 0 })}</span>
      </div>
      <LineChart
        className="panel__fill"
        data={data}
        xKey="m"
        format={(v, axis) => (axis ? `${(v / 1000).toFixed(v % 1000 ? 1 : 0)}K` : money(v, { decimals: 0 }))}
        series={[
          { key: 'plan', label: 'Your plan', color: palette.blue, area: true },
          { key: 'base', label: 'Minimum', color: '#6b6866', dashed: true },
        ]}
        ticks={4}
        zero={false}
      />
      <label className="slider-row">
        <span>Monthly contribution</span>
        <input
          type="range"
          className="range"
          min={100}
          max={2000}
          step={50}
          value={monthly}
          onChange={(e) => setMonthly(Number(e.target.value))}
        />
        <b>{money(monthly, { decimals: 0 })}</b>
      </label>
    </section>
  )
}

export default function Plan() {
  const { state } = useStore()
  return (
    <div className="grid grid--plan">
      {state.goals.map((g, i) => (
        <GoalTile key={g.id} goal={g} index={i} />
      ))}
      <Budgets />
      <Projection />
    </div>
  )
}
