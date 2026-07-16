import { ToScVal, useBlux, useNetwork, useSacAddress, useWriteContract } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Button, ConnectHint } from '../components/ui'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { LINKS, explorerUrl, short } from '../lib'

const code = `import { ToScVal, useWriteContract } from '@bluxcc/react'

const { mutate, isPending, data, error } = useWriteContract()

mutate({
  call: {
    address: 'C…',            // contract id
    fn: 'transfer',           // function name
    args: [
      ToScVal.address('GFROM…'),
      ToScVal.address('GTO…'),
      ToScVal.i128('1000000'), // build args with the ToScVal helpers
    ],
  },
})
// signs + submits; data resolves to { hash, returnValue, raw }`

export function WriteContractCard() {
  const { user, isAuthenticated, login } = useBlux()
  const network = useNetwork()
  const { data: sac } = useSacAddress('xlm', network)
  const { mutate, isPending, data, error, reset } = useWriteContract()

  const net = network === SUPPORTED_NETWORKS[1] ? 'public' : 'testnet'
  const hash = (data as { hash?: string } | undefined)?.hash

  const send = () => {
    if (!sac || !user?.address) return
    reset()
    mutate({
      call: {
        address: sac,
        fn: 'transfer',
        args: [ToScVal.address(user.address), ToScVal.address(user.address), ToScVal.i128('1')],
      },
    })
  }

  return (
    <DemoCard
      title="Write to a contract"
      hook="useWriteContract() · ToScVal"
      docs={LINKS.hooks}
      requiresAuth
      description="Invoke a state-changing Soroban function as a signed, submitted transaction. The demo calls transfer() on the XLM token contract, moving 1 stroop to yourself."
      code={code}
    >
      {!isAuthenticated ? (
        <ConnectHint onConnect={() => login()} />
      ) : (
        <div className="stack">
          <p className="muted">
            Calls <code>transfer(you, you, 1)</code> on the native SAC{' '}
            {sac ? <code>{short(sac)}</code> : '…'} — costs only the network fee.
          </p>
          <div className="row actions">
            <Button busy={isPending} disabled={!sac} onClick={send}>
              Invoke on {networkName(network)}
            </Button>
          </div>

          {error ? <p className="error">⚠ {error.message}</p> : null}
          {hash ? (
            <p className="ok">
              ✓ Invoked —{' '}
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
