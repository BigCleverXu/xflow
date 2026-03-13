export interface ReplayProtectionConfig {
  enableTimestamp?: boolean
  timestampHeader?: string
  timestampWindow?: number
  enableNonce?: boolean
  nonceHeader?: string
  nonceCacheSize?: number
}

export interface ValidationResult {
  valid: boolean
  error?: string
}

import { toMillis } from '@/utils/dateUtils'

export class ReplayProtection {
  private config: Required<ReplayProtectionConfig>
  private nonceCache: Set<string>
  private nonceCacheList: string[]

  constructor(config?: ReplayProtectionConfig) {
    this.config = {
      enableTimestamp: config?.enableTimestamp ?? true,
      timestampHeader: config?.timestampHeader ?? 'X-Timestamp',
      timestampWindow: config?.timestampWindow ?? 5 * 60 * 1000,
      enableNonce: config?.enableNonce ?? true,
      nonceHeader: config?.nonceHeader ?? 'X-Nonce',
      nonceCacheSize: config?.nonceCacheSize ?? 1000,
    }
    this.nonceCache = new Set()
    this.nonceCacheList = []
  }

  generateProtectedHeaders(): Record<string, string> {
    const headers: Record<string, string> = {}

    if (this.config.enableTimestamp) {
      const timestamp = toMillis().toString()
      headers[this.config.timestampHeader] = timestamp
    }

    if (this.config.enableNonce) {
      const nonce = this.generateNonce()
      headers[this.config.nonceHeader] = nonce
    }

    return headers
  }

  validateRequest(headers: Record<string, string>): ValidationResult {
    if (this.config.enableTimestamp) {
      const timestampHeader = this.config.timestampHeader
      const timestamp = headers[timestampHeader]

      if (!timestamp) {
        return {
          valid: false,
          error: `Missing required timestamp header: ${timestampHeader}`,
        }
      }

      const timestampNum = parseInt(timestamp, 10)
      if (isNaN(timestampNum)) {
        return {
          valid: false,
          error: `Invalid timestamp format: ${timestamp}`,
        }
      }

      const now = toMillis()
      const timeDiff = Math.abs(now - timestampNum)

      if (timeDiff > this.config.timestampWindow) {
        return {
          valid: false,
          error: `Request timestamp expired: ${timeDiff}ms exceeds window of ${this.config.timestampWindow}ms`,
        }
      }
    }

    if (this.config.enableNonce) {
      const nonceHeader = this.config.nonceHeader
      const nonce = headers[nonceHeader]

      if (!nonce) {
        return {
          valid: false,
          error: `Missing required nonce header: ${nonceHeader}`,
        }
      }

      if (this.nonceCache.has(nonce)) {
        return {
          valid: false,
          error: `Nonce already used: ${nonce}`,
        }
      }

      this.addNonce(nonce)
    }

    return { valid: true }
  }

  private generateNonce(): string {
    const randomBytes = new Uint8Array(16)
    crypto.getRandomValues(randomBytes)
    const nonce = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
    return nonce
  }

  private addNonce(nonce: string): void {
    if (this.nonceCache.size >= this.config.nonceCacheSize) {
      const oldestNonce = this.nonceCacheList.shift()
      if (oldestNonce) {
        this.nonceCache.delete(oldestNonce)
      }
    }
    this.nonceCache.add(nonce)
    this.nonceCacheList.push(nonce)
  }

  clearNonceCache(): void {
    this.nonceCache.clear()
    this.nonceCacheList = []
  }

  setTimestampWindow(window: number): void {
    this.config.timestampWindow = window
  }

  setEnableTimestamp(enable: boolean): void {
    this.config.enableTimestamp = enable
  }

  setEnableNonce(enable: boolean): void {
    this.config.enableNonce = enable
  }
}

const defaultReplayProtection = new ReplayProtection()

export const replayProtection = defaultReplayProtection
