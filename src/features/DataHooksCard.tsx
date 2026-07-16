import { useLedgers } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { QueryState } from '../components/ui'
import { LINKS } from '../lib'

const code = `import { useLedgers, Asset } from '@bluxcc/react'

// Latest ledgers, newest first
const { data } = useLedgers({ limit: 6, order: 'desc' })
data?.response.records // ledger records`

/**
 * Blux wraps the whole Horizon read surface in TanStack-Query hooks. They all
 * share the same shape — options in, `{ data, isLoading, error, refetch }` out —
 * so once you've used one, you've used them all.
 */
const REFERENCE: Array<{ name: string; desc: string; usage: string }> = [
  { name: 'useAssets', desc: 'Issued assets on the network', usage: "useAssets({ forCode: 'USDC' })" },
  { name: 'useAccounts', desc: 'Accounts by signer / asset / sponsor', usage: "useAccounts({ forSigner: 'GA…' })" },
  { name: 'useOperations', desc: 'Individual operations', usage: "useOperations({ forAccount: 'GA…' })" },
  { name: 'useEffects', desc: 'Granular ledger effects', usage: "useEffects({ forAccount: 'GA…' })" },
  { name: 'useOffers', desc: 'Open DEX offers', usage: "useOffers({ seller: 'GA…' })" },
  { name: 'useTrades', desc: 'Executed trades', usage: 'useTrades({ forAssetPair: [Asset.native(), usdc] })' },
  { name: 'useOrderbook', desc: 'Live bids & asks for a pair', usage: 'useOrderbook([Asset.native(), usdc])' },
  { name: 'useLiquidityPools', desc: 'AMM pools & reserves', usage: 'useLiquidityPools({ forAssets: [Asset.native(), usdc] })' },
  { name: 'useClaimableBalances', desc: 'Balances you can claim', usage: 'useClaimableBalances({ asset: Asset.native() })' },
  { name: 'useTradeAggregation', desc: 'OHLC price buckets', usage: 'useTradeAggregation([base, counter, start, end, 3_600_000, 0])' },
  { name: 'useStrictSendPaths', desc: 'Paths for a fixed spend', usage: "useStrictSendPaths([Asset.native(), '50', 'GA…'])" },
  { name: 'useStrictReceivePaths', desc: 'Paths for a fixed receive', usage: "useStrictReceivePaths(['GA…', usdc, '100'])" },
]

export function DataHooksCard() {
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
      code={code}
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
        {REFERENCE.map((r) => (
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
