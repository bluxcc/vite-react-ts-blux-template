import { useBlux, useNetwork, useSwitchNetwork } from '@bluxcc/react'
import { SUPPORTED_NETWORKS, networkName } from '../blux'
import { short } from '../lib'
import { Button } from './ui'

/**
 * App bar: brand, a network switcher (useNetwork + useSwitchNetwork), and the
 * connect / profile button (useBlux). This is the one piece of Blux UI almost
 * every dApp needs, so it lives at the top and is easy to lift out.
 */
export function Header() {
  const { isReady, isAuthenticated, user, login, logout, profile } = useBlux()
  const activeNetwork = useNetwork()
  const { switchNetwork } = useSwitchNetwork()

  return (
    <header className="appbar">
      <div className="appbar__inner">
        <a className="brand" href="#top">
          <span className="brand__mark">✦</span>
          <span className="brand__name">Stellar&nbsp;Starter</span>
          <span className="brand__by">· Blux</span>
        </a>

        <div className="appbar__actions">
          <label className="netswitch" title="Active network">
            <span className="netswitch__dot" data-net={networkName(activeNetwork)} />
            <select
              aria-label="Switch network"
              value={activeNetwork}
              onChange={(e) => switchNetwork(e.target.value)}
            >
              {SUPPORTED_NETWORKS.map((n) => (
                <option key={n} value={n}>
                  {networkName(n)}
                </option>
              ))}
            </select>
          </label>

          {!isReady ? (
            <Button variant="ghost" disabled>
              Loading…
            </Button>
          ) : isAuthenticated ? (
            <div className="account-chip">
              <button className="account-chip__addr" onClick={() => profile()}>
                {short(user?.address)}
              </button>
              <button
                className="account-chip__out"
                title="Disconnect"
                onClick={() => logout()}
              >
                ⏻
              </button>
            </div>
          ) : (
            <Button onClick={() => login()}>Connect Wallet</Button>
          )}
        </div>
      </div>
    </header>
  )
}
