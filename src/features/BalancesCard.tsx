import { useState } from 'react'
import { useBalances, useBlux } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, ConnectHint, QueryState } from '../components/ui'
import { LINKS, short } from '../lib'

const code = `import { useBalances } from '@bluxcc/react'

// Defaults to the connected wallet. Set includeZeroBalances: false to
// drop empty trustlines. Great to refetch in useTransfer's onSuccess.
const { data: balances } = useBalances({ includeZeroBalances: true })

const xlm = balances?.find((b) => b.asset_type === 'native')`

type BalanceLine = {
  asset_type: string
  balance: string
  asset_code?: string
  asset_issuer?: string
}

export function BalancesCard() {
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
      code={code}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <>
          <div className="row wrap actions">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={includeZero}
                onChange={(e) => setIncludeZero(e.target.checked)}
              />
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
                        {b.asset_issuer ? (
                          <code>{short(b.asset_issuer)}</code>
                        ) : (
                          <span className="muted">native</span>
                        )}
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
