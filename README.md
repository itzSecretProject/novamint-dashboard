# Novamint

A dark-mode personal finance dashboard, built in React from a UI mockup.

**[Live demo →](https://itzsecretproject.github.io/novamint-dashboard/)**

![Home](docs/home.png)

The home screen is a close recreation of the original design. The other five sections (Analytics, Transactions, Payment, Plan and Cards) aren't in the mockup, so I designed them to match it.

| Analytics | Payment | Cards |
| --- | --- | --- |
| ![Analytics](docs/analytics.png) | ![Payment](docs/payment.png) | ![Cards](docs/cards.png) |

## What you can do

Everything runs on fake data held in memory. Actions on one page show up on the others: send $20 to Kenji and the balance on Home, the Visa card's balance, the transaction list and the card activity all update. A reload resets everything.

- **Home**: hover the spending gauge, switch the budget chart between 3, 6 and 9 months, filter recent transactions.
- **Analytics**: hover the cash-flow chart for monthly figures, switch between 6 and 12 months.
- **Transactions**: search, filter by type or category, click a row to see its details.
- **Payment**: pick a contact, enter an amount on the keypad (your keyboard works too) and send it. You can also pay upcoming bills.
- **Plan**: add money to goals, drag sliders to change budget limits, and see the savings projection change with your monthly contribution.
- **Cards**: flip a card to see its number and CVV, freeze it, change its monthly limit, toggle payment settings.

## Running locally

```bash
npm install
npm run dev
```

`npm run build` outputs a static site to `dist/`.

## How it's put together

- **React 19 + Vite**, no UI kit or chart library. Charts are hand-written SVG and styles are one plain CSS file.
- **Scaling**: the desktop layout is built at the mockup's 1100px width and scaled to the window with CSS `zoom`, so the proportions stay the same at any desktop size. Below 760px the cards stack into a single column.
- **Routing** is hash-based (`#/cards`), so it works on GitHub Pages without a server.
- **State** lives in a single `useReducer` store in `src/store.jsx`. All demo data is in `src/data.js`.

```
src/
├── App.jsx          routing and scaling
├── store.jsx        shared state and actions
├── data.js          demo data
├── styles.css
├── lib/             formatting helpers and hooks
├── components/      header, icons, charts, shared UI
└── pages/           one file per section
```

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

## Credits

- UI design: the original mockup this was rebuilt from. Credit to its designer.
- Font: [Google Sans](https://fonts.google.com/specimen/Google+Sans)
- Icons: [Lucide](https://lucide.dev); brand logos from [Simple Icons](https://simpleicons.org)
- Avatars: [randomuser.me](https://randomuser.me)
