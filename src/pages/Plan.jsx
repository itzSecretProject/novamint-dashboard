import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LineChart, Progress } from '../components/charts'
import { CountUp, Money } from '../components/Money'
import { CategoryIcon } from '../components/TransactionIcon'
import { palette } from '../data'
import { money, pct } from '../lib/format'
import { projectSavings } from '../lib/projection'
import { useStore } from '../store/context'

const GOAL_STEP = 100
const BUDGET_WARN_PCT = 85
const BUDGET_LIMIT_RANGE = { min: 50, max: 1000, step: 10 }
const CONTRIBUTION_RANGE = { min: 100, max: 2000, step: 50 }
const MINIMUM_COLOR = '#6b6866'

/* ---------- Goals ---------- */

function GoalTile({ goal, index }) {
  const { actions } = useStore()
  const isComplete = goal.current >= goal.target

  return (
    <section className="card goal-tile" style={{ '--i': index }}>
      <div className="goal__fill" style={{ width: `${(goal.current / goal.target) * 100}%` }} />
      <div className="goal-tile__head">
        <span className="goal-tile__icon">
          <CategoryIcon name={goal.icon} size={16} />
        </span>
        <span className="goal-tile__name">
          <strong>{goal.name}</strong>
          <small>by {goal.due}</small>
        </span>
        <button
          type="button"
          className="arrow-btn is-static"
          aria-label={`Add $${GOAL_STEP} to ${goal.name}`}
          title={`Add $${GOAL_STEP}`}
          disabled={isComplete}
          onClick={() => actions.contributeToGoal(goal.id, GOAL_STEP)}
        >
          <Plus size={15} />
        </button>
      </div>
      <div className="goal-tile__foot">
        <p className="money money--flow">
          <CountUp value={goal.current} prefix="$" />
          <span className="goal__target">/${goal.target.toLocaleString('en-US')}</span>
        </p>
        <span className="pill-badge is-static">{isComplete ? 'Done' : `${pct(goal.current, goal.target)}%`}</span>
      </div>
    </section>
  )
}

/* ---------- Budgets ---------- */

function BudgetRow({ budget, index, onLimitChange }) {
  const isNearLimit = pct(budget.spent, budget.limit) >= BUDGET_WARN_PCT

  return (
    <li style={{ '--i': index }}>
      <span className="budget-list__icon" style={{ color: budget.color }}>
        <CategoryIcon name={budget.icon} size={16} />
      </span>
      <div className="budget-list__body">
        <div className="budget-list__top">
          <strong>{budget.name}</strong>
          <span className={isNearLimit ? 'is-warn' : ''}>
            {money(budget.spent)} <small>/ {money(budget.limit, { decimals: 0 })}</small>
          </span>
        </div>
        <Progress value={budget.spent} max={budget.limit} color={isNearLimit ? palette.pink : budget.color} />
        <input
          type="range"
          className="range"
          {...BUDGET_LIMIT_RANGE}
          value={budget.limit}
          aria-label={`${budget.name} limit`}
          onChange={(e) => onLimitChange(budget.id, Number(e.target.value))}
        />
      </div>
    </li>
  )
}

function Budgets() {
  const { state, actions } = useStore()
  const spent = state.budgets.reduce((sum, b) => sum + b.spent, 0)
  const limit = state.budgets.reduce((sum, b) => sum + b.limit, 0)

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
        {state.budgets.map((budget, i) => (
          <BudgetRow key={budget.id} budget={budget} index={i} onLimitChange={actions.setBudgetLimit} />
        ))}
      </ul>
    </section>
  )
}

/* ---------- Projection ---------- */

const PROJECTION_SERIES = [
  { key: 'plan', label: 'Your plan', color: palette.blue, area: true },
  { key: 'base', label: 'Minimum', color: MINIMUM_COLOR, dashed: true },
]

function formatProjection(value, isAxis) {
  if (!isAxis) return money(value, { decimals: 0 })
  return `${(value / 1000).toFixed(value % 1000 ? 1 : 0)}K`
}

function Projection() {
  const { state } = useStore()
  const [monthly, setMonthly] = useState(500)
  const saved = state.goals.reduce((sum, goal) => sum + goal.current, 0)
  const data = useMemo(() => projectSavings({ start: saved, monthly }), [saved, monthly])
  const projected = data.at(-1).plan

  return (
    <section className="card panel area-projection">
      <div className="panel__head">
        <div className="panel__heading">
          <h2 className="panel__title">Savings projection</h2>
          <span className="panel__sub">Next 12 months · 4% APY</span>
        </div>
        {PROJECTION_SERIES.map((series) => (
          <span key={series.key} className="key">
            <i style={{ background: series.color }} /> {series.label}
          </span>
        ))}
      </div>
      <div className="projection__summary">
        <Money value={projected} className="money--flow projection__value" cents={false} />
        <span className="chip-light">+{money(projected - saved, { decimals: 0 })}</span>
      </div>
      <LineChart
        className="panel__fill"
        data={data}
        xKey="m"
        format={formatProjection}
        series={PROJECTION_SERIES}
        ticks={4}
        zero={false}
      />
      <label className="slider-row">
        <span>Monthly contribution</span>
        <input
          type="range"
          className="range"
          {...CONTRIBUTION_RANGE}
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
      {state.goals.map((goal, i) => (
        <GoalTile key={goal.id} goal={goal} index={i} />
      ))}
      <Budgets />
      <Projection />
    </div>
  )
}
