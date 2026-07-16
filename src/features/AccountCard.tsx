import { useState } from 'react'
import { useAccount, useBlux, useNetwork } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, Field, QueryState, Stat } from '../components/ui'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { LINKS, explorerUrl, short } from '../lib'

const code = `import { useAccount } from '@bluxcc/react'

// No address → the connected wallet. Pass one to inspect any account.
const { data: account, isLoading, error } = useAccount({ address: 'GA…' })

account?.sequence
account?.subentry_count
account?.balances // Horizon balance lines`

export function AccountCard() {
  const { user } = useBlux()
  const network = useNetwork()
  const [input, setInput] = useState('')
  const address = input.trim() || user?.address || ''

  const { data, isLoading, error, refetch, isFetching } = useAccount(
    address ? { address } : undefined,
    { enabled: Boolean(address) },
  )

  const net = network === SUPPORTED_NETWORKS[1] ? 'public' : 'testnet'

  return (
    <DemoCard
      title="Account"
      hook="useAccount()"
      docs={LINKS.hooks}
      description="Load a single account's on-chain state from Horizon. Defaults to the connected wallet; type any G… address to inspect it."
      code={code}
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
                href={explorerUrl(net, 'account', address)}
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
