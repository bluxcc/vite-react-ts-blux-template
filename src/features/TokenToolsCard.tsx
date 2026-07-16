import { useState } from 'react'
import { useNetwork, useSacAddress, useTokenMetadata } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Field, QueryState, Stat } from '../components/ui'
import { LINKS, short } from '../lib'

const code = `import { useSacAddress, useTokenMetadata } from '@bluxcc/react'

// Every classic asset has a deterministic Soroban contract id (its SAC).
const { data: sac } = useSacAddress('USDC:GA…')   // → 'C…'

// Read SEP-41 metadata straight from the contract (simulation only).
const { data: meta } = useTokenMetadata(sac ?? '', undefined, {
  enabled: Boolean(sac),
})
// meta → { decimals: 7, name: 'USD Coin', symbol: 'USDC', owner?: 'G…' }`

type TokenMeta = { decimals?: number; name?: string; symbol?: string; owner?: string }

export function TokenToolsCard() {
  const network = useNetwork()
  const [asset, setAsset] = useState('xlm')
  const { data: sac, error: sacError } = useSacAddress(asset.trim() || 'xlm', network)
  const { data, isLoading, error } = useTokenMetadata(sac ?? '', undefined, {
    enabled: Boolean(sac),
  })
  const meta = (data ?? {}) as TokenMeta

  return (
    <DemoCard
      title="Asset → Token"
      hook="useSacAddress() · useTokenMetadata()"
      docs={LINKS.hooks}
      description="Bridge classic Stellar assets to Soroban: derive an asset's Stellar Asset Contract id locally, then read its on-chain token metadata."
      code={code}
    >
      <Field
        label="Asset (xlm or CODE:ISSUER)"
        value={asset}
        onChange={(e) => setAsset(e.target.value)}
      />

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
