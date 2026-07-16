import { useNetwork, useSwitchNetwork } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Badge, Button, Stat } from '../components/ui'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { LINKS } from '../lib'

const code = `import { useNetwork, useSwitchNetwork } from '@bluxcc/react'

const network = useNetwork()                    // active passphrase
const { networks, switchNetwork } = useSwitchNetwork()

switchNetwork(networks.testnet)                 // change the active network
// every network-scoped hook (useBalances, useAccount, …) refetches`

/**
 * `useNetwork` reads the active network; `useSwitchNetwork` changes it. Every
 * data hook is network-scoped, so switching re-runs them automatically. Only
 * networks listed in the provider config can be selected.
 */
export function NetworkCard() {
  const active = useNetwork()
  const { switchNetwork } = useSwitchNetwork()

  return (
    <DemoCard
      title="Networks"
      hook="useNetwork() · useSwitchNetwork()"
      docs={`${LINKS.docs}/configuration`}
      description="Read and switch the active Stellar network. Switching refetches every network-scoped query in the app."
      code={code}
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
        {SUPPORTED_NETWORKS.map((n) => (
          <Button
            key={n}
            variant={n === active ? 'primary' : 'ghost'}
            onClick={() => switchNetwork(n)}
          >
            {networkName(n)}
          </Button>
        ))}
      </div>
    </DemoCard>
  )
}
