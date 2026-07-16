import { ToScVal, useBlux, useNetwork, useReadContracts, useSacAddress } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { QueryState, Stat } from '../components/ui'
import { LINKS, short } from '../lib'

const code = `import { ToScVal, useReadContracts, useSacAddress } from '@bluxcc/react'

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

data?.values // decoded return values, index-aligned with the calls`

export function SorobanReadCard() {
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
        ...(user?.address
          ? [{ address: sac, fn: 'balance', args: [ToScVal.address(user.address)] }]
          : []),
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
      code={code}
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
