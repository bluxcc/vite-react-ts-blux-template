import { useState } from 'react'
import { copy } from '../lib'

/** A read-only code snippet with a copy button. Plain text — no highlighter dep. */
export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const onCopy = () => {
    copy(code.trim())
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <div className="code">
      <button className="code__copy" onClick={onCopy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="code__pre">
        <code>{code.trim()}</code>
      </pre>
    </div>
  )
}
