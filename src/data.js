/**
 * Demo data. Every number, name and image the UI shows comes from this file.
 */

export const user = {
  name: 'Emma Wilson',
  email: 'emma@novamint.app',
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

export const palette = {
  blue: '#bfe1fb',
  pink: '#ec8bec',
  teal: '#2ec5c9',
  white: '#f5f5f5',
  steel: '#7f93a6',
  violet: '#a99cf5',
}

/* ---------- home ---------- */

export const stats = {
  income: { value: 2436, change: 10, trend: 'up' },
  expense: { value: 1359, change: 2, trend: 'down' },
}

export const balance = 25230

export const balanceInfo = {
  change: 10,
  delta: '+ $2,780.00',
  // Heights (px) of the mini activity chart in the Total balance card
  sparkline: [
    2, 7, 6, 5, 8, 6, 11, 20, 15, 27, 24, 18, 9, 13, 10, 8, 12, 16, 23, 27, 31, 33, 35, 38, 40, 41, 42, 40, 34,
  ],
}

export const savings = { value: 1364 }

export const spending = {
  total: 894.52,
  // order = position on the gauge, left → right
  segments: [
    { id: 'clothes', label: 'Clothes', pct: 20, color: palette.teal },
    { id: 'other', label: 'Other', pct: 15, color: palette.white },
    { id: 'food', label: 'Food', pct: 25, color: palette.blue },
    { id: 'auto', label: 'Auto & Transport', pct: 40, color: palette.pink },
  ],
  // order in the legend
  legend: ['auto', 'food', 'clothes', 'other'],
  selected: 'food',
}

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

/* ---------- people ---------- */

export const contacts = [
  { id: 'kenji', name: 'Kenji Sato', handle: '@kenji.sato', avatar: 'https://randomuser.me/api/portraits/men/86.jpg' },
  {
    id: 'olivia',
    name: 'Olivia Reed',
    handle: '@oliviareed',
    avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
  },
  { id: 'lucas', name: 'Lucas Martin', handle: '@lucasm', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' },
  { id: 'maya', name: 'Maya Chen', handle: '@mayachen', avatar: 'https://randomuser.me/api/portraits/women/68.jpg' },
  { id: 'daniel', name: 'Daniel Ortiz', handle: '@dortiz', avatar: 'https://randomuser.me/api/portraits/men/52.jpg' },
  {
    id: 'sofia',
    name: 'Sofia Rossi',
    handle: '@sofiarossi',
    avatar: 'https://randomuser.me/api/portraits/women/12.jpg',
  },
  { id: 'noah', name: 'Noah Becker', handle: '@noahb', avatar: 'https://randomuser.me/api/portraits/men/22.jpg' },
]

export const contactsById = Object.fromEntries(contacts.map((c) => [c.id, c]))

/* ---------- money ---------- */

export const categories = {
  Groceries: { icon: 'cart', color: palette.blue, group: 'food' },
  Food: { icon: 'food', color: palette.blue, group: 'food' },
  Transport: { icon: 'car', color: palette.pink, group: 'auto' },
  Clothes: { icon: 'shirt', color: palette.teal, group: 'clothes' },
  Subscriptions: { icon: 'tv', color: palette.violet, group: 'other' },
  Electronics: { icon: 'laptop', color: palette.steel, group: 'other' },
  Shopping: { icon: 'store', color: palette.white, group: 'other' },
  Travel: { icon: 'plane', color: palette.teal, group: 'other' },
  Transfer: { icon: 'transfer', color: palette.steel, group: 'other' },
  Salary: { icon: 'bank', color: palette.blue, group: 'income' },
  Freelance: { icon: 'briefcase', color: palette.pink, group: 'income' },
  Bills: { icon: 'receipt', color: palette.white, group: 'other' },
}

export const transactions = [
  {
    id: 't1',
    name: 'Adobe Creative Cloud',
    brand: 'adobe',
    category: 'Subscriptions',
    date: '2026-11-08T19:15',
    amount: -26.99,
    card: 'visa',
  },
  {
    id: 't2',
    name: 'Walmart',
    brand: 'walmart',
    category: 'Groceries',
    date: '2026-11-06T18:23',
    amount: -438.54,
    card: 'visa',
  },
  {
    id: 't3',
    name: 'Apple',
    brand: 'apple',
    category: 'Electronics',
    date: '2026-11-06T10:03',
    amount: -20.9,
    card: 'visa',
  },
  {
    id: 't4',
    name: 'PayPal',
    brand: 'paypal',
    category: 'Shopping',
    date: '2026-11-03T11:55',
    amount: -49.89,
    card: 'master',
  },
  { id: 't5', name: 'Chase', brand: 'chase', category: 'Salary', date: '2026-11-01T16:47', amount: 3563, card: 'visa' },
  {
    id: 't6',
    name: 'Netflix',
    brand: 'netflix',
    category: 'Subscriptions',
    date: '2026-10-31T21:10',
    amount: -15.49,
    card: 'master',
  },
  {
    id: 't7',
    name: 'Uber',
    brand: 'uber',
    category: 'Transport',
    date: '2026-10-30T08:42',
    amount: -23.4,
    card: 'visa',
  },
  {
    id: 't8',
    name: 'Starbucks',
    brand: 'starbucks',
    category: 'Food',
    date: '2026-10-30T07:55',
    amount: -6.75,
    card: 'virtual',
  },
  {
    id: 't9',
    name: 'Olivia Reed',
    contact: 'olivia',
    category: 'Transfer',
    date: '2026-10-27T13:20',
    amount: 120,
    card: 'visa',
    note: 'Concert tickets',
  },
  {
    id: 't10',
    name: 'Shell',
    brand: 'shell',
    category: 'Transport',
    date: '2026-10-26T17:05',
    amount: -54.2,
    card: 'master',
  },
  {
    id: 't11',
    name: 'Zara',
    brand: 'zara',
    category: 'Clothes',
    date: '2026-10-25T16:30',
    amount: -89.9,
    card: 'visa',
  },
  {
    id: 't12',
    name: 'Spotify',
    brand: 'spotify',
    category: 'Subscriptions',
    date: '2026-10-24T09:00',
    amount: -10.99,
    card: 'virtual',
  },
  {
    id: 't13',
    name: 'Airbnb',
    brand: 'airbnb',
    category: 'Travel',
    date: '2026-10-22T20:45',
    amount: -312,
    card: 'master',
  },
  {
    id: 't14',
    name: 'Upwork',
    brand: 'upwork',
    category: 'Freelance',
    date: '2026-10-20T10:15',
    amount: 1250,
    card: 'visa',
  },
  {
    id: 't15',
    name: "McDonald's",
    brand: 'mcdonalds',
    category: 'Food',
    date: '2026-10-19T13:02',
    amount: -12.3,
    card: 'virtual',
  },
  {
    id: 't16',
    name: 'Kenji Sato',
    contact: 'kenji',
    category: 'Transfer',
    date: '2026-10-18T19:40',
    amount: -60,
    card: 'visa',
    note: 'Dinner split',
  },
  {
    id: 't17',
    name: 'Nike',
    brand: 'nike',
    category: 'Clothes',
    date: '2026-10-15T11:25',
    amount: -129.99,
    card: 'master',
  },
  {
    id: 't18',
    name: 'Uber Eats',
    brand: 'ubereats',
    category: 'Food',
    date: '2026-10-12T20:18',
    amount: -32.6,
    card: 'virtual',
  },
  {
    id: 't19',
    name: 'YouTube Premium',
    brand: 'youtube',
    category: 'Subscriptions',
    date: '2026-10-10T08:00',
    amount: -13.99,
    card: 'visa',
  },
  {
    id: 't20',
    name: 'Chase',
    brand: 'chase',
    category: 'Salary',
    date: '2026-10-01T16:45',
    amount: 3563,
    card: 'visa',
  },
]

export const cards = [
  {
    id: 'visa',
    brand: 'visa',
    label: 'Visa Platinum',
    theme: 'blue',
    number: '4532 8810 2231 7954',
    last4: '7954',
    expiry: '05/27',
    cvv: '381',
    balance: 1476,
    limit: 5000,
    spent: 2140,
    frozen: false,
    settings: { online: true, contactless: true, atm: false, international: true },
  },
  {
    id: 'master',
    brand: 'mastercard',
    label: 'Mastercard World',
    theme: 'graphite',
    number: '5412 7720 0193 3021',
    last4: '3021',
    expiry: '11/28',
    cvv: '702',
    balance: 4210.55,
    limit: 8000,
    spent: 3120,
    frozen: false,
    settings: { online: true, contactless: false, atm: true, international: false },
  },
  {
    id: 'virtual',
    brand: 'visa',
    label: 'Virtual card',
    theme: 'light',
    number: '4929 1150 6604 8840',
    last4: '8840',
    expiry: '09/26',
    cvv: '214',
    balance: 320,
    limit: 600,
    spent: 196,
    frozen: false,
    settings: { online: true, contactless: false, atm: false, international: true },
  },
]

export const bills = [
  { id: 'b1', name: 'Netflix', brand: 'netflix', category: 'Subscriptions', amount: 15.49, due: 'Nov 12' },
  { id: 'b2', name: 'Spotify', brand: 'spotify', category: 'Subscriptions', amount: 10.99, due: 'Nov 15' },
  { id: 'b3', name: 'Electricity', icon: 'zap', category: 'Bills', amount: 86.2, due: 'Nov 18' },
  { id: 'b4', name: 'Internet', icon: 'wifi', category: 'Bills', amount: 49.99, due: 'Nov 20' },
  { id: 'b5', name: 'Rent', icon: 'home', category: 'Bills', amount: 1200, due: 'Dec 1' },
]

export const goals = [
  { id: 'macbook', name: 'New MacBook', icon: 'laptop', current: 1700, target: 3400, due: 'Mar 2027' },
  { id: 'japan', name: 'Trip to Japan', icon: 'plane', current: 2450, target: 5000, due: 'Jul 2027' },
  { id: 'emergency', name: 'Emergency fund', icon: 'shield', current: 6800, target: 10000, due: 'Dec 2027' },
  { id: 'car', name: 'New car', icon: 'car', current: 900, target: 12000, due: 'Jun 2028' },
]

export const budgets = [
  { id: 'food', name: 'Food & Groceries', icon: 'food', spent: 451.84, limit: 600, color: palette.blue },
  { id: 'transport', name: 'Transport', icon: 'car', spent: 543.6, limit: 600, color: palette.pink },
  { id: 'clothes', name: 'Clothes', icon: 'shirt', spent: 219.89, limit: 300, color: palette.teal },
  { id: 'subs', name: 'Subscriptions', icon: 'tv', spent: 67.46, limit: 80, color: palette.violet },
  { id: 'shopping', name: 'Shopping', icon: 'store', spent: 49.89, limit: 250, color: palette.white },
  { id: 'travel', name: 'Travel', icon: 'plane', spent: 312, limit: 400, color: palette.steel },
]

/* ---------- analytics ---------- */

export const kpis = [
  { id: 'income', title: 'Income', value: 4812, change: 8, trend: 'up' },
  { id: 'expenses', title: 'Expenses', value: 2604, change: 13, trend: 'down' },
  { id: 'saved', title: 'Saved', value: 2208, change: 21, trend: 'up' },
]

export const netWorthChange = 10

export const weeklyChange = -8

export const transactionTrends = {
  moneyIn: { change: 14, trend: 'up' },
  moneyOut: { change: 6, trend: 'down' },
}

export const cashflow = [
  { m: 'Dec', income: 3.1, expense: 2.4 },
  { m: 'Jan', income: 3.4, expense: 2.7 },
  { m: 'Feb', income: 3.2, expense: 2.2 },
  { m: 'Mar', income: 3.6, expense: 2.9 },
  { m: 'Apr', income: 3.5, expense: 2.6 },
  { m: 'May', income: 3.9, expense: 3.1 },
  { m: 'Jun', income: 4.1, expense: 2.8 },
  { m: 'Jul', income: 3.8, expense: 3.3 },
  { m: 'Aug', income: 4.6, expense: 2.9 },
  { m: 'Sep', income: 4.4, expense: 3.4 },
  { m: 'Oct', income: 4.9, expense: 3.0 },
  { m: 'Nov', income: 4.8, expense: 2.6 },
]

export const weekly = [
  { d: 'Mon', v: 42.1 },
  { d: 'Tue', v: 86.4 },
  { d: 'Wed', v: 31.2 },
  { d: 'Thu', v: 120.5 },
  { d: 'Fri', v: 64.9 },
  { d: 'Sat', v: 158.3 },
  { d: 'Sun', v: 73.6 },
]

export const notifications = [
  { id: 'n1', icon: 'in', title: 'Salary received', body: '+$3,563.00 from Chase', time: '2h ago' },
  { id: 'n2', icon: 'alert', title: 'Budget alert', body: 'Transport is at 91% of its limit', time: '5h ago' },
  { id: 'n3', icon: 'bill', title: 'Bill due soon', body: 'Netflix · $15.49 on Nov 12', time: '1d ago' },
  { id: 'n4', icon: 'goal', title: 'Goal milestone', body: 'New MacBook reached 50%', time: '2d ago' },
]
