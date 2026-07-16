import type { ReactNode } from 'react'
import { useBlux } from '@bluxcc/react'
import { Header } from './components/Header'
import { Button } from './components/ui'
import { APP_ID, LINKS } from './blux'
import { short } from './lib'

import { SessionCard } from './features/SessionCard'
import { AppearanceCard } from './features/AppearanceCard'
import { NetworkCard } from './features/NetworkCard'
import { SigningCard } from './features/SigningCard'
import { TransferCard } from './features/TransferCard'
import { SwapCard } from './features/SwapCard'
import { AccountCard } from './features/AccountCard'
import { BalancesCard } from './features/BalancesCard'
import { HistoryCard } from './features/HistoryCard'
import { SorobanReadCard } from './features/SorobanReadCard'
import { WriteContractCard } from './features/WriteContractCard'
import { TokenToolsCard } from './features/TokenToolsCard'
import { DataHooksCard } from './features/DataHooksCard'

import './App.css'

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="section">
      <div className="section__head">
        <span className="section__eyebrow">{eyebrow}</span>
        <h2 className="section__title">{title}</h2>
      </div>
      <div className="grid">{children}</div>
    </section>
  )
}

function Hero() {
  const { isAuthenticated, user, login, profile } = useBlux()
  return (
    <section id="top" className="hero">
      <span className="hero__badge">✦ Stellar dApp Starter · powered by Blux</span>
      <h1 className="hero__title">
        Everything <span className="grad">@bluxcc/react</span> can do — in one template.
      </h1>
      <p className="hero__sub">
        Wallet, email, passkey &amp; social auth, signing, payments, swaps, Soroban contracts and
        the full Horizon read surface. Each card is a self-contained, copy-pasteable example.
        Delete what you don't need and ship your idea.
      </p>
      <div className="hero__cta">
        {isAuthenticated ? (
          <Button onClick={() => profile()}>{short(user?.address, 6, 6)} · Profile</Button>
        ) : (
          <Button onClick={() => login()}>Connect Wallet</Button>
        )}
        <a className="btn btn--ghost" href={LINKS.reactDocs} target="_blank" rel="noreferrer">
          React docs ↗
        </a>
        <a className="btn btn--ghost" href={LINKS.dashboard} target="_blank" rel="noreferrer">
          Dashboard ↗
        </a>
      </div>
      <p className="hero__meta">
        app id <code>{APP_ID}</code> · edit it in <code>src/blux.ts</code>
      </p>
    </section>
  )
}

function App() {
  return (
    <>
      <Header />
      <main className="page">
        <Hero />

        <Section id="connect" eyebrow="01 · Onboarding" title="Get connected">
          <SessionCard />
          <NetworkCard />
          <AppearanceCard />
        </Section>

        <Section id="actions" eyebrow="02 · Transactions" title="Sign, send &amp; swap">
          <SigningCard />
          <TransferCard />
          <SwapCard />
        </Section>

        <Section id="data" eyebrow="03 · Reads" title="Account data">
          <AccountCard />
          <BalancesCard />
          <HistoryCard />
        </Section>

        <Section id="soroban" eyebrow="04 · Smart contracts" title="Soroban">
          <SorobanReadCard />
          <WriteContractCard />
          <TokenToolsCard />
        </Section>

        <Section id="explore" eyebrow="05 · The rest" title="Explore the chain">
          <DataHooksCard />
        </Section>
      </main>

      <footer className="footer">
        <span>
          Built with{' '}
          <a href={LINKS.docs} target="_blank" rel="noreferrer">
            Blux
          </a>{' '}
          · Vite · React · TypeScript
        </span>
        <span className="footer__links">
          <a href={LINKS.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={LINKS.demo} target="_blank" rel="noreferrer">
            Live demo
          </a>
          <a href={LINKS.hooks} target="_blank" rel="noreferrer">
            Hooks
          </a>
        </span>
      </footer>
    </>
  )
}

export default App
