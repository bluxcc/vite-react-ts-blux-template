import type { ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'
import { Badge } from './ui'

type DemoCardProps = {
  /** Card heading, e.g. "Balances". */
  title: string
  /** The hook/method being shown, e.g. "useBalances()". Rendered as a badge. */
  hook: string
  /** One or two sentences on what it does. */
  description: string
  /** Docs link for this feature. */
  docs?: string
  /** Marks features that need a connected wallet. */
  requiresAuth?: boolean
  /** The essential code snippet users can copy and paste. */
  code: string
  /** The live, interactive demo. */
  children: ReactNode
}

/**
 * The wrapper every feature demo uses: a titled card with the hook name, a
 * description, the live demo, and a collapsible code snippet to copy.
 */
export function DemoCard({
  title,
  hook,
  description,
  docs,
  requiresAuth,
  code,
  children,
}: DemoCardProps) {
  return (
    <article className="card">
      <header className="card__head">
        <div className="card__titles">
          <h3 className="card__title">{title}</h3>
          <code className="card__hook">{hook}</code>
        </div>
        <div className="card__tags">
          {requiresAuth ? <Badge tone="warn">needs wallet</Badge> : null}
          {docs ? (
            <a className="card__docs" href={docs} target="_blank" rel="noreferrer">
              Docs ↗
            </a>
          ) : null}
        </div>
      </header>

      <p className="card__desc">{description}</p>

      <div className="card__demo">{children}</div>

      <details className="card__code">
        <summary>View code</summary>
        <CodeBlock code={code} />
      </details>
    </article>
  )
}
