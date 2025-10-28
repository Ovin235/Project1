export async function hashPassword(password: string): Promise<string> {
  // Use Web Crypto API to compute SHA-256 and return hex string
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder()
    const data = enc.encode(password)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    return hashHex
  }
  // Very minimal fallback using Node's crypto if available (e.g., in tests)
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const nodeCrypto = require('crypto') as typeof import('crypto')
    return nodeCrypto.createHash('sha256').update(password, 'utf8').digest('hex')
  } catch {
    // Final fallback (not cryptographically safe, only to avoid runtime errors in unsupported envs)
    return password
  }
}
