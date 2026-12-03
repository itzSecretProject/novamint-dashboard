import { useMemo, useReducer } from 'react'
import * as seed from '../data'
import { localIso } from '../lib/format'
import { StoreContext } from './context'
import { ActionType, createInitialState, reducer } from './reducer'

let sequence = 0
const createId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(sequence += 1)}`

const DEFAULT_CARD_ID = seed.cards[0].id

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, seed, createInitialState)

  const actions = useMemo(
    () => ({
      sendMoney: ({ contact, amount, note, cardId }) =>
        dispatch({
          type: ActionType.SEND_MONEY,
          contact,
          amount,
          note,
          cardId,
          txId: createId('tx'),
          date: localIso(),
        }),
      payBill: (billId) =>
        dispatch({
          type: ActionType.PAY_BILL,
          billId,
          cardId: DEFAULT_CARD_ID,
          txId: createId('tx'),
          date: localIso(),
        }),
      contributeToGoal: (goalId, amount) =>
        dispatch({ type: ActionType.CONTRIBUTE_TO_GOAL, goalId, amount, toastId: createId('toast') }),
      setBudgetLimit: (budgetId, limit) => dispatch({ type: ActionType.SET_BUDGET_LIMIT, budgetId, limit }),
      toggleCardSetting: (cardId, setting) => dispatch({ type: ActionType.TOGGLE_CARD_SETTING, cardId, setting }),
      setCardLimit: (cardId, limit) => dispatch({ type: ActionType.SET_CARD_LIMIT, cardId, limit }),
      toggleCardFrozen: (cardId) =>
        dispatch({ type: ActionType.TOGGLE_CARD_FROZEN, cardId, toastId: createId('toast') }),
      markNotificationsRead: () => dispatch({ type: ActionType.MARK_NOTIFICATIONS_READ }),
      selectPayee: (contactId) => dispatch({ type: ActionType.SELECT_PAYEE, contactId }),
      dismissToast: (toastId) => dispatch({ type: ActionType.DISMISS_TOAST, toastId }),
    }),
    [],
  )

  const value = useMemo(() => ({ state, actions }), [state, actions])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
