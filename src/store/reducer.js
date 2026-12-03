import { money } from '../lib/format'

/**
 * Pure state transitions for the dashboard.
 *
 * Anything non-deterministic (ids, timestamps) is created by the action
 * creators in `StoreProvider` and passed in, so the reducer stays testable.
 */

export const ActionType = {
  SEND_MONEY: 'sendMoney',
  PAY_BILL: 'payBill',
  CONTRIBUTE_TO_GOAL: 'contributeToGoal',
  SET_BUDGET_LIMIT: 'setBudgetLimit',
  TOGGLE_CARD_SETTING: 'toggleCardSetting',
  SET_CARD_LIMIT: 'setCardLimit',
  TOGGLE_CARD_FROZEN: 'toggleCardFrozen',
  MARK_NOTIFICATIONS_READ: 'markNotificationsRead',
  SELECT_PAYEE: 'selectPayee',
  DISMISS_TOAST: 'dismissToast',
}

export function createInitialState(seed) {
  return {
    balance: seed.balance,
    transactions: seed.transactions,
    cards: seed.cards,
    bills: seed.bills.map((bill) => ({ ...bill, paid: false })),
    goals: seed.goals,
    budgets: seed.budgets,
    notifications: seed.notifications.map((n) => ({ ...n, read: false })),
    payeeId: seed.contacts[0]?.id ?? null,
    toast: null,
  }
}

const updateById = (list, id, update) => list.map((item) => (item.id === id ? update(item) : item))

function debitCard(cards, cardId, amount) {
  return updateById(cards, cardId, (card) => ({
    ...card,
    balance: card.balance - amount,
    spent: card.spent + amount,
  }))
}

export function reducer(state, action) {
  switch (action.type) {
    case ActionType.SEND_MONEY: {
      const { contact, amount, note, cardId, txId, date } = action
      const transaction = {
        id: txId,
        name: contact.name,
        contact: contact.id,
        category: 'Transfer',
        date,
        amount: -amount,
        card: cardId,
        note,
      }
      return {
        ...state,
        balance: state.balance - amount,
        transactions: [transaction, ...state.transactions],
        cards: debitCard(state.cards, cardId, amount),
        toast: { id: txId, text: `${money(amount)} sent to ${contact.name}` },
      }
    }

    case ActionType.PAY_BILL: {
      const bill = state.bills.find((b) => b.id === action.billId)
      if (!bill || bill.paid) return state
      const transaction = {
        id: action.txId,
        name: bill.name,
        brand: bill.brand,
        icon: bill.icon,
        category: bill.category,
        date: action.date,
        amount: -bill.amount,
        card: action.cardId,
      }
      return {
        ...state,
        balance: state.balance - bill.amount,
        bills: updateById(state.bills, bill.id, (b) => ({ ...b, paid: true })),
        transactions: [transaction, ...state.transactions],
        cards: debitCard(state.cards, action.cardId, bill.amount),
        toast: { id: action.txId, text: `${bill.name} paid · ${money(bill.amount)}` },
      }
    }

    case ActionType.CONTRIBUTE_TO_GOAL:
      return {
        ...state,
        goals: updateById(state.goals, action.goalId, (goal) => ({
          ...goal,
          current: Math.min(goal.target, goal.current + action.amount),
        })),
        toast: { id: action.toastId, text: `${money(action.amount, { decimals: 0 })} added to your goal` },
      }

    case ActionType.SET_BUDGET_LIMIT:
      return {
        ...state,
        budgets: updateById(state.budgets, action.budgetId, (b) => ({ ...b, limit: action.limit })),
      }

    case ActionType.TOGGLE_CARD_SETTING:
      return {
        ...state,
        cards: updateById(state.cards, action.cardId, (card) => ({
          ...card,
          settings: { ...card.settings, [action.setting]: !card.settings[action.setting] },
        })),
      }

    case ActionType.SET_CARD_LIMIT:
      return {
        ...state,
        cards: updateById(state.cards, action.cardId, (card) => ({ ...card, limit: action.limit })),
      }

    case ActionType.TOGGLE_CARD_FROZEN: {
      const card = state.cards.find((c) => c.id === action.cardId)
      if (!card) return state
      return {
        ...state,
        cards: updateById(state.cards, card.id, (c) => ({ ...c, frozen: !c.frozen })),
        toast: { id: action.toastId, text: `Card •${card.last4} ${card.frozen ? 'unfrozen' : 'frozen'}` },
      }
    }

    case ActionType.MARK_NOTIFICATIONS_READ:
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }

    case ActionType.SELECT_PAYEE:
      return { ...state, payeeId: action.contactId }

    case ActionType.DISMISS_TOAST:
      return state.toast?.id === action.toastId ? { ...state, toast: null } : state

    default:
      return state
  }
}
