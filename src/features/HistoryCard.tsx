import { useState } from 'react'
import { useBlux, useNetwork, usePayments, useTransactions } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Badge, Field, QueryState } from '../components/ui'
import { SUPPORTED_NETWORKS } from '../blux'
import { LINKS, explorerUrl, short } from '../lib'

const code = `import { useTransactions, usePayments } from '@bluxcc/react'

const { data: txs } = useTransactions({ forAccount: 'GA…', limit: 10, order: 'desc' })
txs?.response.records.forEach((t) => console.log(t.hash, t.successful))

const { data: pays } = usePayments({ forAccount: 'GA…', limit: 10, order: 'desc' })
pays?.response.records // payments, create-account, path payments, merges`

type Tab = 'transactions' | 'payments'

export function HistoryCard() {
  const { user } = useBlux()
  const network = useNetwork()
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<Tab>('transactions')
  const address = input.trim() || user?.address || ''
  const enabled = Boolean(address)
  const net = network === SUPPORTED_NETWORKS[1] ? 'public' : 'testnet'

  const txs = useTransactions(
    { forAccount: address, limit: 10, order: 'desc' },
    { enabled: enabled && tab === 'transactions' },
  )
  const pays = usePayments(
    { forAccount: address, limit: 10, order: 'desc' },
    { enabled: enabled && tab === 'payments' },
  )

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
      code={code}
    >
      <Field
        label="Account"
        placeholder={user?.address ?? 'G…'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="tabs">
        <button className={tab === 'transactions' ? 'tab tab--on' : 'tab'} onClick={() => setTab('transactions')}>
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
            isEmpty={
              !active.isLoading &&
              (tab === 'transactions' ? txRecords.length === 0 : payRecords.length === 0)
            }
            emptyText="Nothing here yet."
          />

          {tab === 'transactions' && txRecords.length > 0 ? (
            <ul className="feed">
              {txRecords.map((t) => (
                <li key={t.hash} className="feed__row">
                  <a href={explorerUrl(net, 'tx', t.hash)} target="_blank" rel="noreferrer">
                    <code>{short(t.hash, 8, 8)}</code>
                  </a>
                  <span className="muted">{t.operation_count} ops</span>
                  <Badge tone={t.successful ? 'ok' : 'warn'}>
                    {t.successful ? 'success' : 'failed'}
                  </Badge>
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
