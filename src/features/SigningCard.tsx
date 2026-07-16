import { useState } from 'react'
import { StellarSdk, useAccount, useBlux, useNetwork } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, ConnectHint, Field, Result } from '../components/ui'
import { LINKS } from '../lib'

const code = `import { StellarSdk, useAccount, useBlux, useNetwork } from '@bluxcc/react'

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
await signAuthEntry(authEntryXdr)`

/**
 * Everything that needs a signature. `signMessage` proves address ownership;
 * `signTransaction` returns signed XDR without broadcasting; `sendTransaction`
 * signs *and* submits; `signAuthEntry` handles Soroban authorization entries.
 */
export function SigningCard() {
  const { user, isAuthenticated, login, signMessage, signTransaction, sendTransaction, signAuthEntry } =
    useBlux()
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
      code={code}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <div className="subdemo">
            <Field
              label="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button
              busy={busy === 'signMessage'}
              onClick={() => run('signMessage', () => signMessage(message))}
            >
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
