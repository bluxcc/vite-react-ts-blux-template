// Small presentation helpers shared across the demo cards.
import { LINKS } from './blux'

/** Shorten a Stellar address / hash for display: GABC…WXYZ. */
export const short = (value?: string, lead = 4, tail = 4): string => {
  if (!value) return ''
  if (value.length <= lead + tail + 1) return value
  return `${value.slice(0, lead)}…${value.slice(-tail)}`
}

/** Copy text to the clipboard, ignoring failures (e.g. denied permissions). */
export const copy = (text: string): void => {
  void navigator.clipboard?.writeText(text).catch(() => {})
}

/** Build a StellarExpert explorer URL for an account or transaction. */
export const explorerUrl = (
  network: 'public' | 'testnet',
  kind: 'account' | 'tx',
  id: string,
): string => `https://stellar.expert/explorer/${network}/${kind}/${id}`

/** Pretty-print any value as indented JSON (BigInt-safe, never throws). */
export const pretty = (value: unknown): string => {
  try {
    return JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 2)
  } catch {
    return String(value)
  }
}

export { LINKS }
