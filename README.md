# Stellar dApp Starter — powered by Blux

A **Vite + React + TypeScript** template with [`@bluxcc/react`](https://docs.blux.cc/react)
fully wired up. It ships a live, interactive showcase of **every** Blux feature —
wallet/email/passkey/social auth, message & transaction signing, payments, swaps,
Soroban contract reads/writes, and the whole Horizon read surface — with each
feature isolated in its own **copy-pasteable** component.

Clone it, drop in your app id, delete the cards you don't need, and build your idea.

<p align="center"><em>Multi-auth wallet connect · signing · payments · swaps · Soroban · chain data</em></p>

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

### 1. Add your app id

Create an app at **[dashboard.blux.cc](https://dashboard.blux.cc)** and paste the id into
[`src/blux.ts`](src/blux.ts):

```ts
export const APP_ID = 'your-app-id'
```

The template ships with a demo id already set so it runs out of the box.

### 2. Configure the provider

All SDK setup lives in [`src/main.tsx`](src/main.tsx) — networks, login methods,
persistence, explorer and theme. Every option is commented inline.

```tsx
<BluxProvider
  config={{
    appId: APP_ID,
    appName: APP_NAME,
    networks: [networks.testnet, networks.mainnet],
    defaultNetwork: networks.testnet,
    loginMethods: ['wallet', 'email', 'passkey'],
    appearance: { accentColor: '#aa3bff', borderRadius: '14px' },
  }}
>
  <App />
</BluxProvider>
```

> `BluxProvider` also provides the TanStack `QueryClient` the data hooks use — you
> don't need your own `<QueryClientProvider>`.

## What's inside

Each card under `src/features/` is standalone. Lift one out and it just works
(as long as it's rendered inside `BluxProvider`).

| Area | Component | Blux API |
| --- | --- | --- |
| Session & auth | `SessionCard` | `useBlux` → `login` `logout` `profile` `fundMe` `user` `isAuthenticated` |
| Theming | `AppearanceCard` | `setAppearance` |
| Networks | `NetworkCard`, `Header` | `useNetwork`, `useSwitchNetwork` |
| Signing | `SigningCard` | `signMessage` `signTransaction` `sendTransaction` `signAuthEntry` |
| Payments | `TransferCard` | `useTransfer` |
| Trading | `SwapCard` | `useSwap` |
| Account | `AccountCard` | `useAccount` |
| Balances | `BalancesCard` | `useBalances` |
| History | `HistoryCard` | `useTransactions`, `usePayments` |
| Soroban read | `SorobanReadCard` | `useReadContracts`, `useSacAddress`, `ToScVal` |
| Soroban write | `WriteContractCard` | `useWriteContract`, `ToScVal` |
| Tokens | `TokenToolsCard` | `useSacAddress`, `useTokenMetadata` |
| Chain data | `DataHooksCard` | `useLedgers` + `useAssets`, `useAccounts`, `useOffers`, `useTrades`, `useOperations`, `useEffects`, `useClaimableBalances`, `useLiquidityPools`, `useOrderbook`, `useTradeAggregation`, `useStrictSendPaths`, `useStrictReceivePaths` |

### Project layout

```
src/
├─ blux.ts               # app id, networks, labels, links  ← edit first
├─ lib.ts                # tiny formatting helpers
├─ main.tsx              # <BluxProvider> setup
├─ App.tsx               # page layout + section composition
├─ components/
│  ├─ Header.tsx         # app bar: network switch + connect button
│  ├─ DemoCard.tsx       # card wrapper (title + code toggle)
│  ├─ CodeBlock.tsx      # copyable snippet
│  └─ ui.tsx             # Button, Field, Badge, Stat, …
└─ features/             # one self-contained card per Blux feature
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with HMR |
| `npm run build` | Typecheck (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## Notes

- The template defaults to **testnet** so you can experiment safely. Fund a testnet
  account from [friendbot](https://friendbot.stellar.org) or the profile modal's
  "Add funds" flow.
- Auth-gated cards (send, swap, write) show a **Connect** prompt until a wallet is
  connected. Read cards (account, balances, history, contract reads) accept any
  `G…` address.
- Social logins (Google, etc.) must be enabled on your Blux dashboard before they
  appear in the login modal.

## Learn more

- **Docs:** https://docs.blux.cc
- **React SDK:** https://docs.blux.cc/react · **Hooks:** https://docs.blux.cc/react/hooks
- **Dashboard:** https://dashboard.blux.cc
- **Live demo:** https://demo.blux.cc
