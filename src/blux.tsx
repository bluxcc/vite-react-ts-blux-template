// ---------------------------------------------------------------------------
// Everything Blux, in one file.
//
//   1 · Setup    your app id + provider config — start here
//   2 · Helpers  small utilities the demo uses
//   3 · Demo     the showcase page — delete it once you've taken what you need
//
// The only other Blux touchpoint is main.tsx, where <BluxProvider> wraps the
// app. Docs: https://docs.blux.cc/react · Dashboard: https://dashboard.blux.cc
// ---------------------------------------------------------------------------

// Keeping config, helpers and components together costs this file Fast Refresh
// (React only hot-swaps modules that export components alone), so edits here
// trigger a full reload. Worth it for one readable file; your own components
// live in your own files and keep HMR.
/* oxlint-disable react/only-export-components */
import { useId, useState } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import {
  networks,
  setAppearance,
  StellarSdk,
  ToScVal,
  useAccount,
  useBalances,
  useBlux,
  useLedgers,
  useNetwork,
  usePayments,
  useReadContracts,
  useSacAddress,
  useSwap,
  useSwitchNetwork,
  useTokenMetadata,
  useTransactions,
  useTransfer,
  useWriteContract,
} from '@bluxcc/react'
import './demo.css'

// ===========================================================================
// 1 · SETUP
// ===========================================================================

/** Your app id from https://dashboard.blux.cc — required for email/passkey/social login. */
export const APP_ID = 'rclkbbcblrkddo7cbx2c'

/**
 * Passed to <BluxProvider> in main.tsx. Only appId, appName and networks are
 * required. Full reference: https://docs.blux.cc/configuration
 */
export const bluxConfig = {
  appId: APP_ID,
  appName: 'Stellar dApp Starter',

  // switchNetwork() can only move between the networks listed here.
  // Available: networks.mainnet | testnet | futurenet | sandbox | standalone
  networks: [networks.testnet, networks.mainnet],
  defaultNetwork: networks.testnet,

  // Which auth methods appear in the login modal. 'email' / 'passkey' / 'google'
  // need your own appId, and socials must be enabled on the dashboard.
  loginMethods: ['wallet', 'email', 'passkey'],
  explorer: 'stellarexpert' as const,

  // Theme the Blux modal to match your brand — every token is optional.
  appearance: {
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    accentColor: '#aa3bff',
    borderRadius: '14px',
  },

  // Also available: lang, isPersistent, excludeWallets, orderWallets, walletConnect.
}

// ===========================================================================
// 2 · HELPERS
// ===========================================================================

/** Friendly label for a network passphrase. */
export const networkName = (passphrase: string): string =>
  ({
    [networks.mainnet]: 'Mainnet',
    [networks.testnet]: 'Testnet',
    [networks.futurenet]: 'Futurenet',
    [networks.sandbox]: 'Sandbox',
    [networks.standalone]: 'Standalone',
  })[passphrase] ?? 'Custom'

/** Shorten an address / hash for display: GABC…WXYZ. */
export const short = (value?: string, lead = 4, tail = 4): string => {
  if (!value) return ''
  if (value.length <= lead + tail + 1) return value
  return `${value.slice(0, lead)}…${value.slice(-tail)}`
}

/** Copy to clipboard, ignoring failures (e.g. denied permissions). */
export const copy = (text: string): void => {
  void navigator.clipboard?.writeText(text).catch(() => {})
}

/** Pretty-print any value as JSON (BigInt-safe, never throws). */
export const pretty = (value: unknown): string => {
  try {
    return JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)
  } catch {
    return String(value)
  }
}

/** StellarExpert link for an account or transaction on the given network. */
export const explorerUrl = (network: string, kind: 'account' | 'tx', id: string): string =>
  `https://stellar.expert/explorer/${network === networks.mainnet ? 'public' : 'testnet'}/${kind}/${id}`

// ===========================================================================
// 3 · DEMO
//
// Everything below is the showcase you see at localhost:5173. It's here to be
// read and stolen from — delete from this line down (plus demo.css) to start
// with a blank app.
// ===========================================================================

const LINKS = {
  docs: 'https://docs.blux.cc',
  reactDocs: 'https://docs.blux.cc/react',
  hooks: 'https://docs.blux.cc/react/hooks',
  dashboard: 'https://dashboard.blux.cc',
  demo: 'https://demo.blux.cc',
  github: 'https://github.com/bluxcc',
}

// --- UI primitives (nothing Blux-specific) ---------------------------------

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger'
  busy?: boolean
}

function Button({ variant = 'primary', busy = false, disabled, children, className = '', ...rest }: ButtonProps) {
  return (
    <button className={`btn btn--${variant} ${className}`.trim()} disabled={disabled || busy} {...rest}>
      {busy ? <span className="spinner" aria-hidden /> : null}
      {children}
    </button>
  )
}

function Field({ label, id, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <label className="field" htmlFor={fieldId}>
      <span className="field__label">{label}</span>
      <input id={fieldId} className="field__input" {...rest} />
    </label>
  )
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'ok' | 'warn' }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{children}</span>
    </div>
  )
}

/** Renders TanStack-Query-style state consistently across cards. */
function QueryState({
  isLoading,
  error,
  isEmpty,
  emptyText = 'No results.',
}: {
  isLoading: boolean
  error?: Error | null
  isEmpty?: boolean
  emptyText?: string
}) {
  if (isLoading) return <p className="muted">Loading…</p>
  if (error) return <p className="error">⚠ {error.message}</p>
  if (isEmpty) return <p className="muted">{emptyText}</p>
  return null
}

/** Monospace output box for JSON / signed XDR / results. */
function Result({ value, label = 'Result' }: { value: unknown; label?: string }) {
  if (value === undefined || value === null) return null
  const text = typeof value === 'string' ? value : pretty(value)
  return (
    <div className="result">
      <div className="result__bar">
        <span>{label}</span>
        <button className="linklike" onClick={() => copy(text)}>
          Copy
        </button>
      </div>
      <pre className="result__body">{text}</pre>
    </div>
  )
}

function ConnectHint({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="connect-hint">
      <span>Connect a wallet to try this.</span>
      <Button variant="ghost" onClick={onConnect}>
        Connect
      </Button>
    </div>
  )
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const onCopy = () => {
    copy(code.trim())
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <div className="code">
      <button className="code__copy" onClick={onCopy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="code__pre">
        <code>{code.trim()}</code>
      </pre>
    </div>
  )
}

/** The wrapper every card below uses: title, hook name, live demo, copyable code. */
function DemoCard({
  title,
  hook,
  description,
  docs,
  requiresAuth,
  code,
  children,
}: {
  title: string
  hook: string
  description: string
  docs?: string
  requiresAuth?: boolean
  code: string
  children: ReactNode
}) {
  return (
    <article className="card">
      <header className="card__head">
        <div className="card__titles">
          <h3 className="card__title">{title}</h3>
          <code className="card__hook">{hook}</code>
        </div>
        <div className="card__tags">
          {requiresAuth ? <Badge tone="warn">needs wallet</Badge> : null}
          {docs ? (
            <a className="card__docs" href={docs} target="_blank" rel="noreferrer">
              Docs ↗
            </a>
          ) : null}
        </div>
      </header>
      <p className="card__desc">{description}</p>
      <div className="card__demo">{children}</div>
      <details className="card__code">
        <summary>View code</summary>
        <CodeBlock code={code} />
      </details>
    </article>
  )
}

// --- Session & auth --------------------------------------------------------

/**
 * The heart of Blux: one hook exposes the whole session. login() opens the
 * multi-method auth modal; profile() and fundMe() open the built-in account and
 * on-ramp modals; user / isAuthenticated / isReady are reactive.
 */
function SessionCard() {
  const { login, logout, profile, fundMe, user, isAuthenticated, isReady } = useBlux()

  return (
    <DemoCard
      title="Session & Auth"
      hook="useBlux()"
      docs={`${LINKS.reactDocs}/usage`}
      description="Connect with a wallet, email, passkey or social — then open the built-in profile and on-ramp modals. All from a single hook."
      code={`import { useBlux } from '@bluxcc/react'

function Account() {
  const { login, logout, profile, fundMe, user, isAuthenticated } = useBlux()

  if (!isAuthenticated) {
    return <button onClick={() => login()}>Connect</button>
  }
  return (
    <>
      <span>{user?.address}</span>
      <button onClick={() => profile()}>Profile</button>
      <button onClick={() => fundMe()}>Add funds</button>
      <button onClick={() => logout()}>Disconnect</button>
    </>
  )
}`}
    >
      <div className="row wrap">
        <Stat label="isReady">
          <Badge tone={isReady ? 'ok' : 'neutral'}>{String(isReady)}</Badge>
        </Stat>
        <Stat label="isAuthenticated">
          <Badge tone={isAuthenticated ? 'ok' : 'neutral'}>{String(isAuthenticated)}</Badge>
        </Stat>
        {isAuthenticated && user ? (
          <>
            <Stat label="address">
              <code title={user.address}>{short(user.address, 6, 6)}</code>
            </Stat>
            <Stat label="authMethod">
              <Badge tone="accent">{user.authMethod}</Badge>
            </Stat>
          </>
        ) : null}
      </div>

      <div className="row wrap actions">
        {!isAuthenticated ? (
          <Button onClick={() => login()}>login()</Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => profile()}>
              profile()
            </Button>
            <Button variant="ghost" onClick={() => fundMe()}>
              fundMe()
            </Button>
            <Button variant="danger" onClick={() => logout()}>
              logout()
            </Button>
          </>
        )}
      </div>
    </DemoCard>
  )
}

// --- Networks --------------------------------------------------------------

/**
 * Every data hook is network-scoped, so switching re-runs them automatically.
 * Only networks listed in bluxConfig.networks can be selected.
 */
function NetworkCard() {
  const active = useNetwork()
  const { switchNetwork } = useSwitchNetwork()

  return (
    <DemoCard
      title="Networks"
      hook="useNetwork() · useSwitchNetwork()"
      docs={`${LINKS.docs}/configuration`}
      description="Read and switch the active Stellar network. Switching refetches every network-scoped query in the app."
      code={`import { useNetwork, useSwitchNetwork } from '@bluxcc/react'

const network = useNetwork()                    // active passphrase
const { networks, switchNetwork } = useSwitchNetwork()

switchNetwork(networks.testnet)                 // change the active network
// every network-scoped hook (useBalances, useAccount, …) refetches`}
    >
      <div className="row wrap">
        <Stat label="active">
          <Badge tone="accent">{networkName(active)}</Badge>
        </Stat>
        <Stat label="passphrase">
          <code className="ellipsis" title={active}>
            {active}
          </code>
        </Stat>
      </div>

      <div className="row wrap actions">
        {bluxConfig.networks.map((n) => (
          <Button key={n} variant={n === active ? 'primary' : 'ghost'} onClick={() => switchNetwork(n)}>
            {networkName(n)}
          </Button>
        ))}
      </div>
    </DemoCard>
  )
}

// --- Appearance ------------------------------------------------------------

const SWATCHES = ['#aa3bff', '#2563eb', '#16a34a', '#f59e0b', '#ec4899']

/** setAppearance patches the modal theme live; the same shape works as bluxConfig.appearance. */
function AppearanceCard() {
  const { login } = useBlux()

  const apply = (accentColor: string) => {
    setAppearance({ accentColor })
    login()
  }

  return (
    <DemoCard
      title="Appearance"
      hook="setAppearance()"
      docs={`${LINKS.docs}/configuration`}
      description="Match the modal to your brand — accent color, radius, fonts, background, logo and more. Tap a color to re-theme and open the login modal."
      code={`import { setAppearance, useBlux } from '@bluxcc/react'

// Restyle the modal at runtime. You can also set the initial
// look via <BluxProvider config={{ appearance: { ... } }}>.
setAppearance({
  accentColor: '#aa3bff',
  borderRadius: '16px',
  // background, textColor, fontFamily, logo, boxShadow, ... all supported
})

const { login } = useBlux()
login() // opens the modal with the new theme`}
    >
      <div className="row wrap">
        {SWATCHES.map((c) => (
          <button key={c} className="swatch" style={{ background: c }} title={`Apply ${c}`} onClick={() => apply(c)} />
        ))}
      </div>
      <div className="row actions">
        <Button variant="ghost" onClick={() => apply('#aa3bff')}>
          Reset & preview
        </Button>
      </div>
    </DemoCard>
  )
}

// --- Signing & submitting --------------------------------------------------

/**
 * signMessage proves address ownership; signTransaction returns signed XDR
 * without broadcasting; sendTransaction signs *and* submits; signAuthEntry
 * handles Soroban authorization entries.
 */
function SigningCard() {
  const { user, isAuthenticated, login, signMessage, signTransaction, sendTransaction, signAuthEntry } = useBlux()
  const network = useNetwork()
  const { data: account, refetch } = useAccount(undefined, { enabled: isAuthenticated })

  const [message, setMessage] = useState('Hello from Blux 👋')
  const [authEntry, setAuthEntry] = useState('')
  const [out, setOut] = useState<{ label: string; value: unknown } | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const run = async (label: string, fn: () => Promise<unknown>) => {
    setErr(null)
    setBusy(label)
    try {
      setOut({ label, value: await fn() })
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  // Build a throwaway self-payment so we always have a valid XDR to sign.
  const buildXdr = async (): Promise<string> => {
    const fresh = (await refetch()).data ?? account
    if (!user?.address || !fresh?.sequence) throw new Error('Account not funded yet.')
    return new StellarSdk.TransactionBuilder(new StellarSdk.Account(user.address, fresh.sequence), {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: network,
    })
      .addOperation(
        StellarSdk.Operation.payment({
          destination: user.address,
          asset: StellarSdk.Asset.native(),
          amount: '1',
        }),
      )
      .setTimeout(120)
      .build()
      .toXDR()
  }

  return (
    <DemoCard
      title="Signing & Submitting"
      hook="signMessage · signTransaction · sendTransaction · signAuthEntry"
      docs={`${LINKS.reactDocs}/usage`}
      requiresAuth
      description="Sign messages, sign a transaction without broadcasting, sign-and-submit in one call, or sign a Soroban auth entry. Blux shows the approval UI automatically."
      code={`import { StellarSdk, useAccount, useBlux, useNetwork } from '@bluxcc/react'

const { user, signMessage, signTransaction, sendTransaction, signAuthEntry } = useBlux()
const network = useNetwork()
const { data: account, refetch } = useAccount()

// 1. Sign an arbitrary message
await signMessage('Hello from Blux 👋')

// 2. Build a transaction, then sign (no submit) or sign + submit
const fresh = (await refetch()).data ?? account
const source = new StellarSdk.Account(user.address, fresh.sequence)
const xdr = new StellarSdk.TransactionBuilder(source, {
  fee: StellarSdk.BASE_FEE,
  networkPassphrase: network,
})
  .addOperation(StellarSdk.Operation.payment({
    destination: user.address,          // a harmless self-payment
    asset: StellarSdk.Asset.native(),
    amount: '1',
  }))
  .setTimeout(120)
  .build()
  .toXDR()

const signedXdr = await signTransaction(xdr) // signs only
const submitted = await sendTransaction(xdr) // signs + submits, returns { hash, ... }

// 3. Soroban auth entries
await signAuthEntry(authEntryXdr)`}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <div className="subdemo">
            <Field label="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
            <Button busy={busy === 'signMessage'} onClick={() => run('signMessage', () => signMessage(message))}>
              signMessage()
            </Button>
          </div>

          <div className="subdemo">
            <span className="subdemo__note">
              Builds a 1 XLM self-payment on {network.includes('Test') ? 'testnet' : 'the active network'}.
            </span>
            <div className="row wrap">
              <Button
                variant="ghost"
                busy={busy === 'signTransaction'}
                onClick={() => run('signTransaction', async () => signTransaction(await buildXdr()))}
              >
                signTransaction()
              </Button>
              <Button
                busy={busy === 'sendTransaction'}
                onClick={() => run('sendTransaction', async () => sendTransaction(await buildXdr()))}
              >
                sendTransaction()
              </Button>
            </div>
          </div>

          <div className="subdemo">
            <Field
              label="Auth entry XDR (advanced)"
              placeholder="base64 Soroban auth entry…"
              value={authEntry}
              onChange={(e) => setAuthEntry(e.target.value)}
            />
            <Button
              variant="ghost"
              busy={busy === 'signAuthEntry'}
              disabled={!authEntry.trim()}
              onClick={() => run('signAuthEntry', () => signAuthEntry(authEntry.trim()))}
            >
              signAuthEntry()
            </Button>
          </div>

          {err ? <p className="error">⚠ {err}</p> : null}
          {out ? <Result label={out.label} value={out.value} /> : null}
        </div>
      )}
    </DemoCard>
  )
}

// --- Transfer --------------------------------------------------------------

function TransferCard() {
  const { isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { transfer, isPending, data, error, reset } = useTransfer()

  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('1')
  const [asset, setAsset] = useState('xlm')
  const [claimable, setClaimable] = useState(true)

  const hash = (data as { hash?: string } | undefined)?.hash
  const canSend = to.trim().length > 0 && Number(amount) > 0

  const onSend = () => {
    reset()
    transfer({ to: to.trim(), amount: amount.trim(), asset: asset.trim() || 'xlm', claimable })
  }

  return (
    <DemoCard
      title="Send / Transfer"
      hook="useTransfer()"
      docs={LINKS.hooks}
      requiresAuth
      description="One hook for every payment path — native XLM, issued assets, SEP-41 tokens, federated addresses — picking createAccount vs. payment vs. claimable balance for you."
      code={`import { useTransfer } from '@bluxcc/react'

const { transfer, isPending, data, error } = useTransfer()

// Native XLM
transfer({ to: 'GB…', amount: '10.5' })

// Issued asset, falling back to a claimable balance if needed
transfer({ to: 'GB…', amount: '10', asset: 'USDC:GA…', claimable: true })

// SEP-41 token (integer base units)
transfer({ to: 'GB…', amount: '1000000', token: 'C…' })

// Federated address works too
transfer({ to: 'alice*example.com', amount: '5' })`}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <Field
            label="To (G… / M… / name*domain.com)"
            value={to}
            placeholder="GB…"
            onChange={(e) => setTo(e.target.value)}
          />
          <div className="row">
            <Field label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Field label="Asset (xlm or CODE:ISSUER)" value={asset} onChange={(e) => setAsset(e.target.value)} />
          </div>
          <label className="checkbox">
            <input type="checkbox" checked={claimable} onChange={(e) => setClaimable(e.target.checked)} />
            fall back to a claimable balance if the recipient can't receive it
          </label>

          <div className="row actions">
            <Button busy={isPending} disabled={!canSend} onClick={onSend}>
              Send on {networkName(network)}
            </Button>
          </div>

          {error ? <p className="error">⚠ {error.message}</p> : null}
          {hash ? (
            <p className="ok">
              ✓ Sent —{' '}
              <a href={explorerUrl(network, 'tx', hash)} target="_blank" rel="noreferrer">
                {short(hash, 8, 8)} ↗
              </a>
            </p>
          ) : null}
        </div>
      )}
    </DemoCard>
  )
}

// --- Swap ------------------------------------------------------------------

function SwapCard() {
  const { isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { swap, isPending, data, error, reset } = useSwap()

  const [fromAsset, setFrom] = useState('xlm')
  const [toAsset, setTo] = useState('USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5')
  const [amount, setAmount] = useState('10')
  const [type, setType] = useState<'exactIn' | 'exactOut'>('exactIn')

  const hash = (data as { hash?: string } | undefined)?.hash
  const canSwap = fromAsset.trim() && toAsset.trim() && Number(amount) > 0

  const onSwap = () => {
    reset()
    swap({ fromAsset: fromAsset.trim(), toAsset: toAsset.trim(), amount: amount.trim(), type })
  }

  return (
    <DemoCard
      title="Swap"
      hook="useSwap()"
      docs={LINKS.hooks}
      requiresAuth
      description="Trade one asset for another through the Stellar DEX / AMMs. Blux finds the best path payment and applies a slippage guardrail; you just describe the trade."
      code={`import { useSwap } from '@bluxcc/react'

const { swap, isPending, error } = useSwap()

// Sell exactly 100 XLM for USDC (exactIn is the default)
swap({ fromAsset: 'xlm', toAsset: 'USDC:GA…', amount: '100' })

// Receive exactly 50 USDC, spending a slippage-bounded amount of XLM
swap({ fromAsset: 'xlm', toAsset: 'USDC:GA…', amount: '50', type: 'exactOut' })

// The best path is found automatically; a missing trustline is added for you`}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <div className="row">
            <Field label="From (xlm or CODE:ISSUER)" value={fromAsset} onChange={(e) => setFrom(e.target.value)} />
            <Field label="To (xlm or CODE:ISSUER)" value={toAsset} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="row">
            <Field label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <label className="field">
              <span className="field__label">Type</span>
              <select
                className="field__input"
                value={type}
                onChange={(e) => setType(e.target.value as 'exactIn' | 'exactOut')}
              >
                <option value="exactIn">exactIn (fix amount sent)</option>
                <option value="exactOut">exactOut (fix amount received)</option>
              </select>
            </label>
          </div>

          <div className="row actions">
            <Button busy={isPending} disabled={!canSwap} onClick={onSwap}>
              Swap on {networkName(network)}
            </Button>
          </div>

          {error ? <p className="error">⚠ {error.message}</p> : null}
          {hash ? (
            <p className="ok">
              ✓ Swapped —{' '}
              <a href={explorerUrl(network, 'tx', hash)} target="_blank" rel="noreferrer">
                {short(hash, 8, 8)} ↗
              </a>
            </p>
          ) : null}
        </div>
      )}
    </DemoCard>
  )
}

// --- Account ---------------------------------------------------------------

function AccountCard() {
  const { user } = useBlux()
  const network = useNetwork()
  const [input, setInput] = useState('')
  const address = input.trim() || user?.address || ''

  const { data, isLoading, error, refetch, isFetching } = useAccount(address ? { address } : undefined, {
    enabled: Boolean(address),
  })

  return (
    <DemoCard
      title="Account"
      hook="useAccount()"
      docs={LINKS.hooks}
      description="Load a single account's on-chain state from Horizon. Defaults to the connected wallet; type any G… address to inspect it."
      code={`import { useAccount } from '@bluxcc/react'

// No address → the connected wallet. Pass one to inspect any account.
const { data: account, isLoading, error } = useAccount({ address: 'GA…' })

account?.sequence
account?.subentry_count
account?.balances // Horizon balance lines`}
    >
      <div className="row">
        <Field
          label="Address"
          placeholder={user?.address ?? 'G…'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button variant="ghost" busy={isFetching} onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      {!address ? (
        <p className="muted">Connect a wallet or paste an address above.</p>
      ) : (
        <>
          <QueryState
            isLoading={isLoading}
            error={error}
            isEmpty={!isLoading && !error && data === null}
            emptyText={`Account not found on ${networkName(network)} (unfunded?).`}
          />
          {data ? (
            <>
              <div className="row wrap">
                <Stat label="sequence">
                  <code>{data.sequence}</code>
                </Stat>
                <Stat label="subentries">{data.subentry_count}</Stat>
                <Stat label="balances">{data.balances.length}</Stat>
              </div>
              <a
                className="linklike"
                href={explorerUrl(network, 'account', address)}
                target="_blank"
                rel="noreferrer"
              >
                {short(address, 6, 6)} on StellarExpert ↗
              </a>
            </>
          ) : null}
        </>
      )}
    </DemoCard>
  )
}

// --- Balances --------------------------------------------------------------

type BalanceLine = {
  asset_type: string
  balance: string
  asset_code?: string
  asset_issuer?: string
}

function BalancesCard() {
  const { isAuthenticated, login } = useBlux()
  const [includeZero, setIncludeZero] = useState(true)
  const { data, isLoading, error, refetch, isFetching } = useBalances(
    { includeZeroBalances: includeZero },
    { enabled: isAuthenticated },
  )

  const balances = (data ?? []) as unknown as BalanceLine[]

  return (
    <DemoCard
      title="Balances"
      hook="useBalances()"
      docs={LINKS.hooks}
      requiresAuth
      description="Every asset the connected wallet holds — the native XLM balance plus each trustline — straight from Horizon."
      code={`import { useBalances } from '@bluxcc/react'

// Defaults to the connected wallet. Set includeZeroBalances: false to
// drop empty trustlines. Great to refetch in useTransfer's onSuccess.
const { data: balances } = useBalances({ includeZeroBalances: true })

const xlm = balances?.find((b) => b.asset_type === 'native')`}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <>
          <div className="row wrap actions">
            <label className="checkbox">
              <input type="checkbox" checked={includeZero} onChange={(e) => setIncludeZero(e.target.checked)} />
              include zero balances
            </label>
            <Button variant="ghost" busy={isFetching} onClick={() => refetch()}>
              Refresh
            </Button>
          </div>

          <QueryState
            isLoading={isLoading}
            error={error}
            isEmpty={!isLoading && balances.length === 0}
            emptyText="No balances yet."
          />

          {balances.length > 0 ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Issuer</th>
                    <th className="num">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {balances.map((b, i) => (
                    <tr key={`${b.asset_code ?? b.asset_type}-${i}`}>
                      <td>
                        <strong>{b.asset_type === 'native' ? 'XLM' : b.asset_code ?? '—'}</strong>
                      </td>
                      <td>
                        {b.asset_issuer ? <code>{short(b.asset_issuer)}</code> : <span className="muted">native</span>}
                      </td>
                      <td className="num">{b.balance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}
    </DemoCard>
  )
}

// --- History ---------------------------------------------------------------

function HistoryCard() {
  const { user } = useBlux()
  const network = useNetwork()
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'transactions' | 'payments'>('transactions')
  const address = input.trim() || user?.address || ''
  const enabled = Boolean(address)

  const txs = useTransactions(
    { forAccount: address, limit: 10, order: 'desc' },
    { enabled: enabled && tab === 'transactions' },
  )
  const pays = usePayments({ forAccount: address, limit: 10, order: 'desc' }, { enabled: enabled && tab === 'payments' })

  const txRecords = (txs.data?.response.records ?? []) as unknown as Array<{
    hash: string
    created_at: string
    successful: boolean
    operation_count: number
  }>
  const payRecords = (pays.data?.response.records ?? []) as unknown as Array<{
    id: string
    type: string
    created_at: string
    from?: string
    to?: string
    amount?: string
    asset_code?: string
    asset_type?: string
    starting_balance?: string
  }>

  const active = tab === 'transactions' ? txs : pays

  return (
    <DemoCard
      title="History"
      hook="useTransactions() · usePayments()"
      docs={LINKS.hooks}
      description="Paginated Horizon history for any account. Transactions list envelopes and results; payments narrow it to value movements."
      code={`import { useTransactions, usePayments } from '@bluxcc/react'

const { data: txs } = useTransactions({ forAccount: 'GA…', limit: 10, order: 'desc' })
txs?.response.records.forEach((t) => console.log(t.hash, t.successful))

const { data: pays } = usePayments({ forAccount: 'GA…', limit: 10, order: 'desc' })
pays?.response.records // payments, create-account, path payments, merges`}
    >
      <Field
        label="Account"
        placeholder={user?.address ?? 'G…'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="tabs">
        <button
          className={tab === 'transactions' ? 'tab tab--on' : 'tab'}
          onClick={() => setTab('transactions')}
        >
          Transactions
        </button>
        <button className={tab === 'payments' ? 'tab tab--on' : 'tab'} onClick={() => setTab('payments')}>
          Payments
        </button>
      </div>

      {!address ? (
        <p className="muted">Connect a wallet or paste an address above.</p>
      ) : (
        <>
          <QueryState
            isLoading={active.isLoading}
            error={active.error}
            isEmpty={!active.isLoading && (tab === 'transactions' ? txRecords.length === 0 : payRecords.length === 0)}
            emptyText="Nothing here yet."
          />

          {tab === 'transactions' && txRecords.length > 0 ? (
            <ul className="feed">
              {txRecords.map((t) => (
                <li key={t.hash} className="feed__row">
                  <a href={explorerUrl(network, 'tx', t.hash)} target="_blank" rel="noreferrer">
                    <code>{short(t.hash, 8, 8)}</code>
                  </a>
                  <span className="muted">{t.operation_count} ops</span>
                  <Badge tone={t.successful ? 'ok' : 'warn'}>{t.successful ? 'success' : 'failed'}</Badge>
                </li>
              ))}
            </ul>
          ) : null}

          {tab === 'payments' && payRecords.length > 0 ? (
            <ul className="feed">
              {payRecords.map((p) => (
                <li key={p.id} className="feed__row">
                  <Badge tone="neutral">{p.type.replace(/_/g, ' ')}</Badge>
                  <span>
                    {p.amount ?? p.starting_balance ?? ''}{' '}
                    <strong>{p.asset_type === 'native' || !p.asset_code ? 'XLM' : p.asset_code}</strong>
                  </span>
                  {p.to ? <span className="muted">→ {short(p.to)}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </DemoCard>
  )
}

// --- Soroban: read ---------------------------------------------------------

function SorobanReadCard() {
  const { user } = useBlux()
  // Pass the active network explicitly so the SAC derives correctly from first
  // render (useSacAddress can't resolve the default network during init).
  const network = useNetwork()
  const { data: sac, error: sacError } = useSacAddress('xlm', network)

  const labels = ['decimals', 'symbol', 'name']
  const calls = sac
    ? [
        { address: sac, fn: 'decimals', args: [] },
        { address: sac, fn: 'symbol', args: [] },
        { address: sac, fn: 'name', args: [] },
        ...(user?.address ? [{ address: sac, fn: 'balance', args: [ToScVal.address(user.address)] }] : []),
      ]
    : []

  const { data, isLoading, error } = useReadContracts(calls, undefined, {
    enabled: Boolean(sac) && calls.length > 0,
  })

  const values = (data?.values ?? []) as unknown[]
  const allLabels = user?.address ? [...labels, 'balance'] : labels

  return (
    <DemoCard
      title="Read a contract"
      hook="useReadContracts() · ToScVal · useSacAddress()"
      docs={LINKS.hooks}
      description="Simulate Soroban calls with no signature or fees. Here we derive the native XLM token contract and read its SEP-41 metadata (and your balance, if connected)."
      code={`import { ToScVal, useReadContracts, useSacAddress } from '@bluxcc/react'

// Derive the native XLM Stellar Asset Contract, then simulate reads on it.
// Reads are simulation-only: no signature, no fees.
const { data: sac } = useSacAddress('xlm')

const { data } = useReadContracts(
  [
    { address: sac, fn: 'decimals', args: [] },
    { address: sac, fn: 'symbol', args: [] },
    { address: sac, fn: 'balance', args: [ToScVal.address('GA…')] },
  ],
  undefined,
  { enabled: Boolean(sac) },
)

data?.values // decoded return values, index-aligned with the calls`}
    >
      <div className="row wrap">
        <Stat label="XLM SAC">
          {sac ? <code title={sac}>{short(sac, 6, 6)}</code> : <span className="muted">deriving…</span>}
        </Stat>
      </div>

      <QueryState isLoading={isLoading} error={error ?? sacError} />

      {values.length > 0 ? (
        <div className="row wrap">
          {allLabels.map((label, i) => (
            <Stat key={label} label={label}>
              <code>{String(values[i] ?? '—')}</code>
            </Stat>
          ))}
        </div>
      ) : null}
    </DemoCard>
  )
}

// --- Soroban: write --------------------------------------------------------

function WriteContractCard() {
  const { user, isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { data: sac } = useSacAddress('xlm', network)
  const { mutate, isPending, data, error, reset } = useWriteContract()

  const hash = (data as { hash?: string } | undefined)?.hash

  const send = () => {
    if (!sac || !user?.address) return
    reset()
    mutate({
      call: {
        address: sac,
        fn: 'transfer',
        args: [ToScVal.address(user.address), ToScVal.address(user.address), ToScVal.i128('1')],
      },
    })
  }

  return (
    <DemoCard
      title="Write to a contract"
      hook="useWriteContract() · ToScVal"
      docs={LINKS.hooks}
      requiresAuth
      description="Invoke a state-changing Soroban function as a signed, submitted transaction. The demo calls transfer() on the XLM token contract, moving 1 stroop to yourself."
      code={`import { ToScVal, useWriteContract } from '@bluxcc/react'

const { mutate, isPending, data, error } = useWriteContract()

mutate({
  call: {
    address: 'C…',            // contract id
    fn: 'transfer',           // function name
    args: [
      ToScVal.address('GFROM…'),
      ToScVal.address('GTO…'),
      ToScVal.i128('1000000'), // build args with the ToScVal helpers
    ],
  },
})
// signs + submits; data resolves to { hash, returnValue, raw }`}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <p className="muted">
            Calls <code>transfer(you, you, 1)</code> on the native SAC {sac ? <code>{short(sac)}</code> : '…'} — costs
            only the network fee.
          </p>
          <div className="row actions">
            <Button busy={isPending} disabled={!sac} onClick={send}>
              Invoke on {networkName(network)}
            </Button>
          </div>

          {error ? <p className="error">⚠ {error.message}</p> : null}
          {hash ? (
            <p className="ok">
              ✓ Invoked —{' '}
              <a href={explorerUrl(network, 'tx', hash)} target="_blank" rel="noreferrer">
                {short(hash, 8, 8)} ↗
              </a>
            </p>
          ) : null}
        </div>
      )}
    </DemoCard>
  )
}

// --- Asset → token ---------------------------------------------------------

type TokenMeta = { decimals?: number; name?: string; symbol?: string; owner?: string }

function TokenToolsCard() {
  const network = useNetwork()
  const [asset, setAsset] = useState('xlm')
  const { data: sac, error: sacError } = useSacAddress(asset.trim() || 'xlm', network)
  const { data, isLoading, error } = useTokenMetadata(sac ?? '', undefined, { enabled: Boolean(sac) })
  const meta = (data ?? {}) as TokenMeta

  return (
    <DemoCard
      title="Asset → Token"
      hook="useSacAddress() · useTokenMetadata()"
      docs={LINKS.hooks}
      description="Bridge classic Stellar assets to Soroban: derive an asset's Stellar Asset Contract id locally, then read its on-chain token metadata."
      code={`import { useSacAddress, useTokenMetadata } from '@bluxcc/react'

// Every classic asset has a deterministic Soroban contract id (its SAC).
const { data: sac } = useSacAddress('USDC:GA…')   // → 'C…'

// Read SEP-41 metadata straight from the contract (simulation only).
const { data: meta } = useTokenMetadata(sac ?? '', undefined, {
  enabled: Boolean(sac),
})
// meta → { decimals: 7, name: 'USD Coin', symbol: 'USDC', owner?: 'G…' }`}
    >
      <Field label="Asset (xlm or CODE:ISSUER)" value={asset} onChange={(e) => setAsset(e.target.value)} />

      <div className="row wrap">
        <Stat label="SAC id">
          {sac ? <code title={sac}>{short(sac, 6, 6)}</code> : <span className="muted">—</span>}
        </Stat>
      </div>

      <QueryState isLoading={isLoading} error={error ?? sacError} />

      {data ? (
        <div className="row wrap">
          <Stat label="name">{meta.name ?? '—'}</Stat>
          <Stat label="symbol">{meta.symbol ?? '—'}</Stat>
          <Stat label="decimals">{meta.decimals ?? '—'}</Stat>
          {meta.owner ? (
            <Stat label="owner">
              <code>{short(meta.owner)}</code>
            </Stat>
          ) : null}
        </div>
      ) : null}
    </DemoCard>
  )
}

// --- The rest of the Horizon read surface ----------------------------------

/**
 * Blux wraps every Horizon endpoint in a TanStack-Query hook. They all share the
 * same shape — options in, { data, isLoading, error, refetch } out — so once
 * you've used one, you've used them all.
 */
const MORE_HOOKS = [
  { name: 'useAssets', desc: 'Issued assets on the network', usage: "useAssets({ forCode: 'USDC' })" },
  { name: 'useAccounts', desc: 'Accounts by signer / asset / sponsor', usage: "useAccounts({ forSigner: 'GA…' })" },
  { name: 'useOperations', desc: 'Individual operations', usage: "useOperations({ forAccount: 'GA…' })" },
  { name: 'useEffects', desc: 'Granular ledger effects', usage: "useEffects({ forAccount: 'GA…' })" },
  { name: 'useOffers', desc: 'Open DEX offers', usage: "useOffers({ seller: 'GA…' })" },
  { name: 'useTrades', desc: 'Executed trades', usage: 'useTrades({ forAssetPair: [Asset.native(), usdc] })' },
  { name: 'useOrderbook', desc: 'Live bids & asks for a pair', usage: 'useOrderbook([Asset.native(), usdc])' },
  {
    name: 'useLiquidityPools',
    desc: 'AMM pools & reserves',
    usage: 'useLiquidityPools({ forAssets: [Asset.native(), usdc] })',
  },
  {
    name: 'useClaimableBalances',
    desc: 'Balances you can claim',
    usage: 'useClaimableBalances({ asset: Asset.native() })',
  },
  {
    name: 'useTradeAggregation',
    desc: 'OHLC price buckets',
    usage: 'useTradeAggregation([base, counter, start, end, 3_600_000, 0])',
  },
  { name: 'useStrictSendPaths', desc: 'Paths for a fixed spend', usage: "useStrictSendPaths([Asset.native(), '50', 'GA…'])" },
  { name: 'useStrictReceivePaths', desc: 'Paths for a fixed receive', usage: "useStrictReceivePaths(['GA…', usdc, '100'])" },
]

function DataHooksCard() {
  const { data, isLoading, error } = useLedgers({ limit: 6, order: 'desc' })
  const ledgers = (data?.response.records ?? []) as unknown as Array<{
    sequence: number
    closed_at: string
    successful_transaction_count: number
    operation_count: number
  }>

  return (
    <DemoCard
      title="Chain data hooks"
      hook="useLedgers() + 12 more"
      docs={LINKS.hooks}
      description="A TanStack-Query hook for every Horizon endpoint — same shape across the board. Live: the six most recent ledgers. Below: the rest of the read surface."
      code={`import { useLedgers, Asset } from '@bluxcc/react'

// Latest ledgers, newest first
const { data } = useLedgers({ limit: 6, order: 'desc' })
data?.response.records // ledger records`}
    >
      <QueryState isLoading={isLoading} error={error} />

      {ledgers.length > 0 ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ledger</th>
                <th>Closed</th>
                <th className="num">Txs</th>
                <th className="num">Ops</th>
              </tr>
            </thead>
            <tbody>
              {ledgers.map((l) => (
                <tr key={l.sequence}>
                  <td>
                    <code>#{l.sequence}</code>
                  </td>
                  <td className="muted">{new Date(l.closed_at).toLocaleTimeString()}</td>
                  <td className="num">{l.successful_transaction_count}</td>
                  <td className="num">{l.operation_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="ref-grid">
        {MORE_HOOKS.map((r) => (
          <div key={r.name} className="ref">
            <code className="ref__name">{r.name}</code>
            <span className="ref__desc">{r.desc}</span>
            <code className="ref__usage">{r.usage}</code>
          </div>
        ))}
      </div>
    </DemoCard>
  )
}

// --- Page shell ------------------------------------------------------------

/** App bar: network switcher + connect/profile button — the one piece of Blux UI most dApps need. */
function Header() {
  const { isReady, isAuthenticated, user, login, logout, profile } = useBlux()
  const activeNetwork = useNetwork()
  const { switchNetwork } = useSwitchNetwork()

  return (
    <header className="appbar">
      <div className="appbar__inner">
        <a className="brand" href="#top">
          <span className="brand__mark">✦</span>
          <span className="brand__name">Stellar&nbsp;Starter</span>
          <span className="brand__by">· Blux</span>
        </a>

        <div className="appbar__actions">
          <label className="netswitch" title="Active network">
            <span className="netswitch__dot" data-net={networkName(activeNetwork)} />
            <select
              aria-label="Switch network"
              value={activeNetwork}
              onChange={(e) => switchNetwork(e.target.value)}
            >
              {bluxConfig.networks.map((n) => (
                <option key={n} value={n}>
                  {networkName(n)}
                </option>
              ))}
            </select>
          </label>

          {!isReady ? (
            <Button variant="ghost" disabled>
              Loading…
            </Button>
          ) : isAuthenticated ? (
            <div className="account-chip">
              <button className="account-chip__addr" onClick={() => profile()}>
                {short(user?.address)}
              </button>
              <button className="account-chip__out" title="Disconnect" onClick={() => logout()}>
                ⏻
              </button>
            </div>
          ) : (
            <Button onClick={() => login()}>Connect Wallet</Button>
          )}
        </div>
      </div>
    </header>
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
        Wallet, email, passkey &amp; social auth, signing, payments, swaps, Soroban contracts and the full Horizon read
        surface. Every card below is a copy-pasteable example. Delete what you don't need and ship your idea.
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
        app id <code>{APP_ID}</code> · edit it in <code>src/blux.tsx</code>
      </p>
    </section>
  )
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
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

/** The whole showcase. main.tsx renders this inside <BluxProvider>. */
export function BluxDemo() {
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
