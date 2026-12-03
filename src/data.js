export const user = {
  name: 'Emma',
  avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
}

export const navItems = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'transactions', label: 'Transactions', icon: 'transactions' },
  { id: 'payment', label: 'Payment', icon: 'payment' },
  { id: 'plan', label: 'Plan', icon: 'plan' },
  { id: 'cards', label: 'Cards', icon: 'cards' },
]

export const stats = {
  income: { amount: '2,436', cents: '00', change: 10, trend: 'up' },
  expense: { amount: '1,359', cents: '00', change: 2, trend: 'down' },
}

export const balance = {
  amount: '25,230',
  cents: '00',
  change: 10,
  delta: '+ $2,780.00',
  // Heights (px) of the mini activity chart in the Total balance card
  sparkline: [
    2, 7, 6, 5, 8, 6, 11, 20, 15, 27, 24, 18, 9, 13, 10, 8, 12, 16, 23, 27, 31, 33, 35, 38, 40, 41, 42, 40, 34,
  ],
}

export const goal = { current: 1700, target: 3400 }
export const savings = { amount: '1,364', cents: '00' }

export const spending = {
  total: '$894.52',
  // order = position on the gauge, left → right
  segments: [
    { id: 'clothes', label: 'Clothes', pct: 20, color: '#2ec5c9' },
    { id: 'other', label: 'Other', pct: 15, color: '#f5f5f5' },
    { id: 'food', label: 'Food', pct: 25, color: '#b9dcf7' },
    { id: 'auto', label: 'Auto & Transport', pct: 40, color: '#ec8bec' },
  ],
  // order in the legend
  legend: ['auto', 'food', 'clothes', 'other'],
  selected: 'food',
}

export const contacts = [
  { id: 1, name: 'Kenji', avatar: 'https://randomuser.me/api/portraits/men/86.jpg' },
  { id: 2, name: 'Olivia', avatar: 'https://randomuser.me/api/portraits/women/65.jpg' },
  { id: 3, name: 'Lucas', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' },
]

// Values in thousands. Stacked bottom → top: savings, investments, personal, fixed.
export const budget = {
  legend: [
    { id: 'fixed', label: 'Fixed Costs', color: '#bfe1fb' },
    { id: 'personal', label: 'Personal Spending', color: '#7e8f9f' },
    { id: 'investments', label: 'Investments', color: '#575d64' },
    { id: 'savings', label: 'Savings', color: '#3c3f44' },
  ],
  segmentColors: {
    savings: '#3e4146',
    investments: '#565d65',
    personal: '#7f93a6',
    fixed: '#bfe1fb',
  },
  months: [
    { m: 'Jan', savings: 1.9, investments: 1.1, personal: 0.7, fixed: 1.2 },
    { m: 'Feb', savings: 1.2, investments: 1.6, personal: 1.1, fixed: 0.8 },
    { m: 'Mar', savings: 2.4, investments: 0.9, personal: 0.6, fixed: 1.5 },
    { m: 'Apr', savings: 0.9, investments: 1.4, personal: 1.8, fixed: 0.7 },
    { m: 'May', savings: 1.6, investments: 1.2, personal: 0.9, fixed: 1.9 },
    { m: 'Jun', savings: 2.18, investments: 1.34, personal: 0.98, fixed: 1.08 },
    { m: 'Jul', savings: 2.3, investments: 1.64, personal: 0.45, fixed: 1.92 },
    { m: 'Aug', savings: 0.38, investments: 0.86, personal: 1.55, fixed: 0.6 },
    { m: 'Sep', savings: 1.12, investments: 1.8, personal: 0.54, fixed: 2.52 },
    { m: 'Oct', savings: 2.3, investments: 0.86, personal: 0.66, fixed: 0.42 },
    { m: 'Nov', savings: 0.38, investments: 0.86, personal: 2.36, fixed: 0.66 },
  ],
}

export const transactions = [
  { id: 1, name: 'Adobe Creative Cloud', date: '8 Nov · 19:15 PM', amount: -26.99, brand: 'adobe' },
  { id: 2, name: 'Walmart', date: '6 Nov · 18:23 PM', amount: -438.54, brand: 'walmart' },
  { id: 3, name: 'Apple', date: '6 Nov · 10:03 AM', amount: -20.9, brand: 'apple' },
  { id: 4, name: 'PayPal', date: '3 Nov · 11:55 AM', amount: -49.89, brand: 'paypal' },
  { id: 5, name: 'Chase', date: '1 Nov · 16:47 PM', amount: 3563, brand: 'chase' },
]

export const card = { amount: '1,476', cents: '00', last4: '7954', expiry: '05/27' }
