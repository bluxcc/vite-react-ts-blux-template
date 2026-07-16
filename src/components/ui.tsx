// Tiny, dependency-free UI primitives used by the demo cards.
// Nothing Blux-specific here — feel free to delete and use your own components.
import { useId } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { copy as copyText, pretty } from '../lib'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger'
  busy?: boolean
}

export function Button({
  variant = 'primary',
  busy = false,
  disabled,
  children,
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`btn btn--${variant} ${className}`.trim()}
      disabled={disabled || busy}
      {...rest}
    >
      {busy ? <span className="spinner" aria-hidden /> : null}
      {children}
    </button>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string }

export function Field({ label, id, ...rest }: FieldProps) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <label className="field" htmlFor={fieldId}>
      <span className="field__label">{label}</span>
      <input id={fieldId} className="field__input" {...rest} />
    </label>
  )
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'accent' | 'ok' | 'warn'
}) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

/** Renders TanStack-Query-style state consistently across cards. */
export function QueryState({
  isLoading,
  error,
  isEmpty,
  emptyText = 'No results.',
}: {
  isLoading: boolean
  error?: Error | null
  isEmpty?: boolean
  emptyText?: string
}) {
  if (isLoading) return <p className="muted">Loading…</p>
  if (error) return <p className="error">⚠ {error.message}</p>
  if (isEmpty) return <p className="muted">{emptyText}</p>
  return null
}

/** Monospace output box for JSON / signed XDR / results, with a copy button. */
export function Result({ value, label = 'Result' }: { value: unknown; label?: string }) {
  if (value === undefined || value === null) return null
  const text = typeof value === 'string' ? value : pretty(value)
  return (
    <div className="result">
      <div className="result__bar">
        <span>{label}</span>
        <button className="linklike" onClick={() => copyText(text)}>
          Copy
        </button>
      </div>
      <pre className="result__body">{text}</pre>
    </div>
  )
}

/** A labelled key/value stat. */
export function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{children}</span>
    </div>
  )
}

/** Prompts the user to connect first, for auth-gated features. */
export function ConnectHint({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="connect-hint">
      <span>Connect a wallet to try this.</span>
      <Button variant="ghost" onClick={onConnect}>
        Connect
      </Button>
    </div>
  )
}
