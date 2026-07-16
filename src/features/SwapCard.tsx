import { useState } from 'react'
import { useBlux, useNetwork, useSwap } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, ConnectHint, Field } from '../components/ui'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { LINKS, explorerUrl, short } from '../lib'

const code = `import { useSwap } from '@bluxcc/react'

const { swap, isPending, error } = useSwap()

// Sell exactly 100 XLM for USDC (exactIn is the default)
swap({ fromAsset: 'xlm', toAsset: 'USDC:GA…', amount: '100' })

// Receive exactly 50 USDC, spending a slippage-bounded amount of XLM
swap({ fromAsset: 'xlm', toAsset: 'USDC:GA…', amount: '50', type: 'exactOut' })

// The best path is found automatically; a missing trustline is added for you`

export function SwapCard() {
  const { isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { swap, isPending, data, error, reset } = useSwap()

  const [fromAsset, setFrom] = useState('xlm')
  const [toAsset, setTo] = useState('USDC:GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5')
  const [amount, setAmount] = useState('10')
  const [type, setType] = useState<'exactIn' | 'exactOut'>('exactIn')

  const net = network === SUPPORTED_NETWORKS[1] ? 'public' : 'testnet'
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
      code={code}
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
