import { useBlux } from '@bluxcc/react'
import { DemoCard } from '../components/DemoCard'
import { Badge, Button, Stat } from '../components/ui'
import { LINKS, short } from '../lib'

const code = `import { useBlux } from '@bluxcc/react'

function Account() {
  const { login, logout, profile, fundMe, user, isAuthenticated } = useBlux()

  if (!isAuthenticated) {
    return <button onClick={() => login()}>Connect</button>
  }
  return (
    <>
      <span>{user?.address}</span>
      <button onClick={() => profile()}>Profile</button>
      <button onClick={() => fundMe()}>Add funds</button>
      <button onClick={() => logout()}>Disconnect</button>
    </>
  )
}`

/**
 * The heart of Blux: one hook exposes the whole session. `login()` opens the
 * multi-method auth modal; `profile()` and `fundMe()` open the built-in account
 * and on-ramp modals; `user` / `isAuthenticated` / `isReady` are reactive.
 */
export function SessionCard() {
  const { login, logout, profile, fundMe, user, isAuthenticated, isReady } = useBlux()

  return (
    <DemoCard
      title="Session & Auth"
      hook="useBlux()"
      docs={`${LINKS.reactDocs}/usage`}
      description="Connect with a wallet, email, passkey or social — then open the built-in profile and on-ramp modals. All from a single hook."
      code={code}
    >
      <div className="row wrap">
        <Stat label="isReady">
          <Badge tone={isReady ? 'ok' : 'neutral'}>{String(isReady)}</Badge>
        </Stat>
        <Stat label="isAuthenticated">
          <Badge tone={isAuthenticated ? 'ok' : 'neutral'}>
            {String(isAuthenticated)}
          </Badge>
        </Stat>
        {isAuthenticated && user ? (
          <>
            <Stat label="address">
              <code title={user.address}>{short(user.address, 6, 6)}</code>
            </Stat>
            <Stat label="authMethod">
              <Badge tone="accent">{user.authMethod}</Badge>
            </Stat>
          </>
        ) : null}
      </div>

      <div className="row wrap actions">
        {!isAuthenticated ? (
          <Button onClick={() => login()}>login()</Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => profile()}>
              profile()
            </Button>
            <Button variant="ghost" onClick={() => fundMe()}>
              fundMe()
            </Button>
            <Button variant="danger" onClick={() => logout()}>
              logout()
            </Button>
          </>
        )}
      </div>
    </DemoCard>
  )
}
