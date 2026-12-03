import { beforeEach, describe, expect, it } from 'vitest'
import { ActionType, createInitialState, reducer } from './reducer'

const seed = {
  balance: 1000,
  transactions: [],
  cards: [
    {
      id: 'visa',
      last4: '7954',
      balance: 500,
      spent: 100,
      limit: 2000,
      frozen: false,
      settings: { online: true, atm: false },
    },
  ],
  bills: [{ id: 'netflix', name: 'Netflix', brand: 'netflix', category: 'Subscriptions', amount: 15 }],
  goals: [{ id: 'macbook', current: 3300, target: 3400 }],
  budgets: [{ id: 'food', spent: 50, limit: 600 }],
  notifications: [{ id: 'n1' }, { id: 'n2' }],
  contacts: [{ id: 'ana', name: 'Ana Ruiz' }],
}

const DATE = '2026-11-10T12:00'

describe('createInitialState', () => {
  it('marks bills unpaid, notifications unread and preselects the first contact', () => {
    const state = createInitialState(seed)
    expect(state.bills.every((b) => b.paid === false)).toBe(true)
    expect(state.notifications.every((n) => n.read === false)).toBe(true)
    expect(state.payeeId).toBe('ana')
    expect(state.toast).toBeNull()
  })
})

describe('reducer', () => {
  let state
  beforeEach(() => {
    state = createInitialState(seed)
  })

  it('sends money: debits balance and card, records the transfer, shows a toast', () => {
    const next = reducer(state, {
      type: ActionType.SEND_MONEY,
      contact: seed.contacts[0],
      amount: 40,
      note: 'Lunch',
      cardId: 'visa',
      txId: 'tx-1',
      date: DATE,
    })
    expect(next.balance).toBe(960)
    expect(next.cards[0]).toMatchObject({ balance: 460, spent: 140 })
    expect(next.transactions[0]).toMatchObject({
      id: 'tx-1',
      name: 'Ana Ruiz',
      contact: 'ana',
      amount: -40,
      category: 'Transfer',
      note: 'Lunch',
    })
    expect(next.toast).toEqual({ id: 'tx-1', text: '$40.00 sent to Ana Ruiz' })
  })

  it('pays a bill once', () => {
    const action = { type: ActionType.PAY_BILL, billId: 'netflix', cardId: 'visa', txId: 'tx-2', date: DATE }
    const paid = reducer(state, action)
    expect(paid.bills[0].paid).toBe(true)
    expect(paid.balance).toBe(985)
    expect(paid.transactions).toHaveLength(1)
    expect(reducer(paid, action)).toBe(paid)
  })

  it('ignores unknown bills', () => {
    expect(reducer(state, { type: ActionType.PAY_BILL, billId: 'nope', cardId: 'visa' })).toBe(state)
  })

  it('caps goal contributions at the target', () => {
    const next = reducer(state, { type: ActionType.CONTRIBUTE_TO_GOAL, goalId: 'macbook', amount: 500, toastId: 't' })
    expect(next.goals[0].current).toBe(3400)
  })

  it('updates budget and card limits', () => {
    expect(reducer(state, { type: ActionType.SET_BUDGET_LIMIT, budgetId: 'food', limit: 450 }).budgets[0].limit).toBe(
      450,
    )
    expect(reducer(state, { type: ActionType.SET_CARD_LIMIT, cardId: 'visa', limit: 3000 }).cards[0].limit).toBe(3000)
  })

  it('toggles a single card setting', () => {
    const next = reducer(state, { type: ActionType.TOGGLE_CARD_SETTING, cardId: 'visa', setting: 'atm' })
    expect(next.cards[0].settings).toEqual({ online: true, atm: true })
  })

  it('freezes and unfreezes a card with matching toasts', () => {
    const frozen = reducer(state, { type: ActionType.TOGGLE_CARD_FROZEN, cardId: 'visa', toastId: 't1' })
    expect(frozen.cards[0].frozen).toBe(true)
    expect(frozen.toast.text).toBe('Card •7954 frozen')
    const unfrozen = reducer(frozen, { type: ActionType.TOGGLE_CARD_FROZEN, cardId: 'visa', toastId: 't2' })
    expect(unfrozen.toast.text).toBe('Card •7954 unfrozen')
  })

  it('marks all notifications read', () => {
    const next = reducer(state, { type: ActionType.MARK_NOTIFICATIONS_READ })
    expect(next.notifications.every((n) => n.read)).toBe(true)
  })

  it('selects and clears the payee', () => {
    expect(reducer(state, { type: ActionType.SELECT_PAYEE, contactId: null }).payeeId).toBeNull()
  })

  it('only dismisses the toast it was asked to', () => {
    const withToast = { ...state, toast: { id: 'current', text: 'hi' } }
    expect(reducer(withToast, { type: ActionType.DISMISS_TOAST, toastId: 'stale' })).toBe(withToast)
    expect(reducer(withToast, { type: ActionType.DISMISS_TOAST, toastId: 'current' }).toast).toBeNull()
  })

  it('returns the same state for unknown actions', () => {
    expect(reducer(state, { type: 'nope' })).toBe(state)
  })

  it('never mutates the previous state', () => {
    const snapshot = structuredClone(state)
    reducer(state, {
      type: ActionType.SEND_MONEY,
      contact: seed.contacts[0],
      amount: 10,
      cardId: 'visa',
      txId: 'x',
      date: DATE,
    })
    expect(state).toEqual(snapshot)
  })
})
