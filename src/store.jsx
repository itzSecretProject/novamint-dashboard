import { createContext, useCallback, useContext, useMemo, useReducer } from 'react'
import * as data from './data'
import { localIso, money } from './lib/format'

const initialState = {
  balance: data.balanceInfo.start,
  transactions: data.transactions,
  cards: data.cards,
  bills: data.bills.map((b) => ({ ...b, paid: false })),
  goals: data.goals,
  budgets: data.budgets,
  notifications: data.notifications.map((n) => ({ ...n, read: false })),
  payee: null, // contact preselected from Quick transfer
  toast: null,
}

let uid = 0
const newId = (p) => `${p}${Date.now().toString(36)}${(uid += 1)}`

function reducer(state, action) {
  switch (action.type) {
    case 'send': {
      const { contact, amount, note, cardId } = action
      const tx = {
        id: newId('t'),
        name: contact.name,
        contact: contact.id,
        category: 'Transfer',
        date: localIso(),
        amount: -amount,
        card: cardId,
        note,
      }
      return {
        ...state,
        balance: state.balance - amount,
        transactions: [tx, ...state.transactions],
        cards: state.cards.map((c) =>
          c.id === cardId ? { ...c, balance: c.balance - amount, spent: c.spent + amount } : c,
        ),
        toast: { id: tx.id, text: `${money(amount)} sent to ${contact.name}` },
      }
    }
    case 'payBill': {
      const bill = state.bills.find((b) => b.id === action.id)
      if (!bill || bill.paid) return state
      const tx = {
        id: newId('t'),
        name: bill.name,
        brand: bill.brand,
        icon: bill.icon,
        category: bill.category,
        date: localIso(),
        amount: -bill.amount,
        card: 'visa',
      }
      return {
        ...state,
        balance: state.balance - bill.amount,
        bills: state.bills.map((b) => (b.id === bill.id ? { ...b, paid: true } : b)),
        transactions: [tx, ...state.transactions],
        cards: state.cards.map((c) => (c.id === 'visa' ? { ...c, balance: c.balance - bill.amount } : c)),
        toast: { id: tx.id, text: `${bill.name} paid · ${money(bill.amount)}` },
      }
    }
    case 'contribute':
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === action.id ? { ...g, current: Math.min(g.target, g.current + action.amount) } : g,
        ),
        toast: { id: newId('g'), text: `${money(action.amount, { decimals: 0 })} added to your goal` },
      }
    case 'setBudget':
      return { ...state, budgets: state.budgets.map((b) => (b.id === action.id ? { ...b, limit: action.limit } : b)) }
    case 'cardSetting':
      return {
        ...state,
        cards: state.cards.map((c) =>
          c.id === action.id ? { ...c, settings: { ...c.settings, [action.key]: !c.settings[action.key] } } : c,
        ),
      }
    case 'cardLimit':
      return { ...state, cards: state.cards.map((c) => (c.id === action.id ? { ...c, limit: action.limit } : c)) }
    case 'freeze': {
      const card = state.cards.find((c) => c.id === action.id)
      return {
        ...state,
        cards: state.cards.map((c) => (c.id === action.id ? { ...c, frozen: !c.frozen } : c)),
        toast: { id: newId('f'), text: `Card •${card.last4} ${card.frozen ? 'unfrozen' : 'frozen'}` },
      }
    }
    case 'readAll':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }
    case 'setPayee':
      return { ...state, payee: action.id }
    case 'clearToast':
      return state.toast?.id === action.id ? { ...state, toast: null } : state
    default:
      return state
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const act = useCallback((type, payload = {}) => dispatch({ type, ...payload }), [])
  const value = useMemo(() => ({ state, act }), [state, act])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => useContext(StoreContext)
