# Novamint

A dark-mode personal finance dashboard, built in React from a UI mockup.

**[Live demo →](https://itzsecretproject.github.io/novamint-dashboard/)**

![Home](docs/home.png)

The home screen is a close recreation of the original design. The other five sections (Analytics, Transactions, Payment, Plan and Cards) aren't in the mockup, so I designed them to match it.

| Analytics                        | Payment                      | Cards                    |
| -------------------------------- | ---------------------------- | ------------------------ |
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

| Command         | What it does                                                                            |
| --------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`   | Dev server with hot reload                                                              |
| `npm test`      | Unit tests (Vitest) for the formatting helpers, transaction maths and the state reducer |
| `npm run lint`  | [oxlint](https://oxc.rs)                                                                |
| `npm run check` | Formatting, lint and tests, the same checks CI runs                                     |
| `npm run build` | Static site in `dist/`                                                                  |

## How it's put together

- **React 19 + Vite**, no UI kit or chart library. Charts are hand-written SVG, styles are plain CSS split by concern.
- **Scaling**: the desktop layout is built at the mockup's 1100px width and scaled to the window with CSS `zoom`, so the proportions stay the same at any desktop size. Below 760px the cards stack into a single column.
- **Routing** is hash-based (`#/cards`), so it works on GitHub Pages without a server.
- **State** is one `useReducer` store. The reducer is pure (ids and timestamps are made by the action creators) so it is unit tested without React. Components read `state` and call `actions` through `useStore()`.
- **Data**: every number, name and image the UI shows comes from `src/data.js`.

```
src/
├── App.jsx                layout scaling and page switch
├── data.js                demo data
├── store/
│   ├── reducer.js         pure state transitions
│   ├── StoreProvider.jsx  action creators + context provider
│   └── context.js         useStore()
├── lib/                   formatting, transaction maths, keypad input, chart geometry, hooks
├── components/            header, cards, charts, controls and other shared pieces
├── pages/                 one file per section
└── styles/                base, layout, components, motion, mobile, plus one file per page
```

## Deployment

Every push and pull request runs formatting, lint, tests and a build (`.github/workflows/ci.yml`). Pushes to `main` that pass are published to GitHub Pages.

## Credits

- UI design: the original mockup this was rebuilt from. Credit to its designer.
- Font: [Google Sans](https://fonts.google.com/specimen/Google+Sans)
- Icons: [Lucide](https://lucide.dev); brand logos from [Simple Icons](https://simpleicons.org)
- Avatars: [randomuser.me](https://randomuser.me)
