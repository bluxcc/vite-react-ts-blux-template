import { useState } from 'react'
import { useBlux, useNetwork, useTransfer } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, ConnectHint, Field } from '../components/ui'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { LINKS, explorerUrl, short } from '../lib'

const code = `import { useTransfer } from '@bluxcc/react'

const { transfer, isPending, data, error } = useTransfer()

// Native XLM
transfer({ to: 'GB…', amount: '10.5' })

// Issued asset, falling back to a claimable balance if needed
transfer({ to: 'GB…', amount: '10', asset: 'USDC:GA…', claimable: true })

// SEP-41 token (integer base units)
transfer({ to: 'GB…', amount: '1000000', token: 'C…' })

// Federated address works too
transfer({ to: 'alice*example.com', amount: '5' })`

export function TransferCard() {
  const { isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { transfer, isPending, data, error, reset } = useTransfer()

  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('1')
  const [asset, setAsset] = useState('xlm')
  const [claimable, setClaimable] = useState(true)

  const net = network === SUPPORTED_NETWORKS[1] ? 'public' : 'testnet'
  const hash = (data as { hash?: string } | undefined)?.hash
  const canSend = to.trim().length > 0 && Number(amount) > 0

  const onSend = () => {
    reset()
    transfer({
      to: to.trim(),
      amount: amount.trim(),
      asset: asset.trim() || 'xlm',
      claimable,
    })
  }

  return (
    <DemoCard
      title="Send / Transfer"
      hook="useTransfer()"
      docs={LINKS.hooks}
      requiresAuth
      description="One hook for every payment path — native XLM, issued assets, SEP-41 tokens, federated addresses — picking createAccount vs. payment vs. claimable balance for you."
      code={code}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <Field label="To (G… / M… / name*domain.com)" value={to} placeholder="GB…" onChange={(e) => setTo(e.target.value)} />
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
              <a href={explorerUrl(net, 'tx', hash)} target="_blank" rel="noreferrer">
                {short(hash, 8, 8)} ↗
              </a>
            </p>
          ) : null}
        </div>
      )}
    </DemoCard>
  )
}
