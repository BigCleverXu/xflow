import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  authProviderRegistry,
  BearerAuthProvider,
  BasicAuthProvider,
} from '@/nodes/auth/AuthProvider'
import {
  AuthPriorityManager,
  PriorityStrategy,
} from '@/nodes/auth/AuthPriorityManager'
import { ReplayProtection } from '@/nodes/auth/ReplayProtection'

describe('BearerAuthProvider', () => {
  let provider: BearerAuthProvider

  beforeEach(() => {
    provider = new BearerAuthProvider()
  })

  it('should have correct type', () => {
    expect(provider.type).toBe('bearer')
  })

  it('should generate header with fixed token value', () => {
    const config = {
      authType: 'bearer' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: 'my-secret-token',
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.headers).toEqual({
      Authorization: 'Bearer my-secret-token',
    })
  })

  it('should generate query with fixed token value', () => {
    const config = {
      authType: 'bearer' as const,
      authSource: 'query' as const,
      tokenSource: 'fixed' as const,
      tokenValue: 'my-secret-token',
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.query).toEqual({
      access_token: 'my-secret-token',
    })
  })

  it('should generate query with custom authKey', () => {
    const config = {
      authType: 'bearer' as const,
      authSource: 'query' as const,
      authKey: 'token',
      tokenSource: 'fixed' as const,
      tokenValue: 'my-secret-token',
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.query).toEqual({
      token: 'my-secret-token',
    })
  })

  it('should support variable reference mode', () => {
    const mockExecutionStore = {
      getVariable: vi.fn((name: string) => {
        if (name === 'authToken') return 'variable-token'
        return undefined
      }),
    }

    const config = {
      authType: 'bearer' as const,
      authSource: 'header' as const,
      tokenSource: 'variable' as const,
      tokenVariable: 'authToken',
    }

    const result = provider.applyAuth(config, mockExecutionStore)

    expect(mockExecutionStore.getVariable).toHaveBeenCalledWith('authToken')
    expect(result.isValid).toBe(true)
    expect(result.headers).toEqual({
      Authorization: 'Bearer variable-token',
    })
  })

  it('should return AUTH_MISSING error when token is missing', () => {
    const config = {
      authType: 'bearer' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: '',
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(false)
    expect(result.error).toEqual({
      code: 'AUTH_MISSING',
      message: 'Bearer token is required but not provided',
    })
  })

  it('should validate token correctly', () => {
    expect(provider.validateToken('valid-token')).toBe(true)
    expect(provider.validateToken('')).toBe(false)
  })
})

describe('BasicAuthProvider', () => {
  let provider: BasicAuthProvider

  beforeEach(() => {
    provider = new BasicAuthProvider()
  })

  it('should have correct type', () => {
    expect(provider.type).toBe('basic')
  })

  it('should generate header with fixed credentials', () => {
    const encodedCredentials = btoa('admin:password123')

    const config = {
      authType: 'basic' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: encodedCredentials,
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.headers).toEqual({
      Authorization: `Basic ${encodedCredentials}`,
    })
  })

  it('should generate query with fixed credentials', () => {
    const encodedCredentials = btoa('admin:password123')

    const config = {
      authType: 'basic' as const,
      authSource: 'query' as const,
      tokenSource: 'fixed' as const,
      tokenValue: encodedCredentials,
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.query).toEqual({
      auth: encodedCredentials,
    })
  })

  it('should use custom authKey for query', () => {
    const encodedCredentials = btoa('admin:password123')

    const config = {
      authType: 'basic' as const,
      authSource: 'query' as const,
      authKey: 'credentials',
      tokenSource: 'fixed' as const,
      tokenValue: encodedCredentials,
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(true)
    expect(result.query).toEqual({
      credentials: encodedCredentials,
    })
  })

  it('should correctly encode credentials to Base64', () => {
    const credentials = 'admin:password123'
    const encoded = btoa(credentials)

    const config = {
      authType: 'basic' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: encoded,
    }

    const result = provider.applyAuth(config, null)

    expect(result.headers?.Authorization).toBe(`Basic ${encoded}`)
  })

  it('should return AUTH_MISSING error when credentials are missing', () => {
    const config = {
      authType: 'basic' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: '',
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(false)
    expect(result.error).toEqual({
      code: 'AUTH_MISSING',
      message: 'Basic auth credentials are required but not provided',
    })
  })

  it('should return AUTH_MISSING error when credentials are invalid format', () => {
    const invalidCredentials = btoa('invalid')

    const config = {
      authType: 'basic' as const,
      authSource: 'header' as const,
      tokenSource: 'fixed' as const,
      tokenValue: invalidCredentials,
    }

    const result = provider.applyAuth(config, null)

    expect(result.isValid).toBe(false)
    expect(result.error).toEqual({
      code: 'AUTH_MISSING',
      message: 'Basic auth credentials are required but not provided',
    })
  })

  it('should validate token correctly', () => {
    expect(provider.validateToken(btoa('user:pass'))).toBe(true)
    expect(provider.validateToken('')).toBe(false)
    expect(provider.validateToken('invalid')).toBe(false)
  })
})

describe('AuthProviderRegistry', () => {
  it('should register and get auth providers', () => {
    const bearer = authProviderRegistry.getAuthProvider('bearer')
    expect(bearer).toBeDefined()
    expect(bearer?.type).toBe('bearer')

    const basic = authProviderRegistry.getAuthProvider('basic')
    expect(basic).toBeDefined()
    expect(basic?.type).toBe('basic')
  })

  it('should check if provider exists', () => {
    expect(authProviderRegistry.hasProvider('bearer')).toBe(true)
    expect(authProviderRegistry.hasProvider('basic')).toBe(true)
    expect(authProviderRegistry.hasProvider('none' as any)).toBe(false)
  })

  it('should get all registered providers', () => {
    const providers = authProviderRegistry.getAllProviders()
    expect(providers).toContain('bearer')
    expect(providers).toContain('basic')
  })
})

describe('AuthPriorityManager', () => {
  it('should have correct priority values', () => {
    expect(PriorityStrategy.HEADER).toBe(1)
    expect(PriorityStrategy.QUERY).toBe(2)
  })

  it('should get priority by source', () => {
    expect(AuthPriorityManager.getPriorityBySource('header')).toBe(
      PriorityStrategy.HEADER,
    )
    expect(AuthPriorityManager.getPriorityBySource('query')).toBe(
      PriorityStrategy.QUERY,
    )
  })

  it('should select header over query when both valid', () => {
    const headerResult = {
      isValid: true,
      headers: { Authorization: 'Bearer token' },
    }

    const queryResult = {
      isValid: true,
      query: { access_token: 'token' },
    }

    const result = AuthPriorityManager.selectHigherPriority(
      headerResult,
      queryResult,
    )
    expect(result.headers).toBeDefined()
    expect(result.query).toBeUndefined()
  })

  it('should merge auth results correctly', () => {
    const headerResult = {
      isValid: true,
      headers: { Authorization: 'Bearer token' },
    }

    const queryResult = {
      isValid: true,
      query: { access_token: 'token' },
    }

    const merged = AuthPriorityManager.mergeAuthResults(
      headerResult,
      queryResult,
    )

    expect(merged.isValid).toBe(true)
    expect(merged.headers).toEqual({ Authorization: 'Bearer token' })
    expect(merged.query).toEqual({ access_token: 'token' })
  })

  it('should return invalid when both results are invalid', () => {
    const headerResult: any = {
      isValid: false,
      error: { code: 'AUTH_MISSING', message: 'Missing token' },
    }

    const queryResult: any = {
      isValid: false,
      error: { code: 'AUTH_MISSING', message: 'Missing token' },
    }

    const merged = AuthPriorityManager.mergeAuthResults(
      headerResult,
      queryResult,
    )

    expect(merged.isValid).toBe(false)
    expect(merged.error).toBeDefined()
  })

  it('should select by source priority with header priority', () => {
    const headerResult = {
      isValid: true,
      headers: { Authorization: 'Bearer token' },
    }

    const queryResult = {
      isValid: true,
      query: { access_token: 'token' },
    }

    const result = AuthPriorityManager.selectBySourcePriority(
      headerResult,
      queryResult,
    )

    expect(result.headers).toBeDefined()
  })

  it('should fallback to query when header is invalid', () => {
    const headerResult: any = {
      isValid: false,
      error: { code: 'AUTH_MISSING', message: 'Missing token' },
    }

    const queryResult = {
      isValid: true,
      query: { access_token: 'token' },
    }

    const result = AuthPriorityManager.selectBySourcePriority(
      headerResult,
      queryResult,
    )

    expect(result.isValid).toBe(true)
    expect(result.query).toBeDefined()
  })

  it('should return invalid when both are invalid in selectBySourcePriority', () => {
    const headerResult: any = {
      isValid: false,
      error: { code: 'AUTH_MISSING', message: 'Missing header token' },
    }

    const queryResult: any = {
      isValid: false,
      error: { code: 'AUTH_MISSING', message: 'Missing query token' },
    }

    const result = AuthPriorityManager.selectBySourcePriority(
      headerResult,
      queryResult,
    )

    expect(result.isValid).toBe(false)
    expect(result.error).toBeDefined()
  })
})

describe('ReplayProtection', () => {
  it('should generate timestamp header', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      enableNonce: false,
    })

    const headers = protection.generateProtectedHeaders()

    expect(headers['X-Timestamp']).toBeDefined()
    expect(parseInt(headers['X-Timestamp'], 10)).toBeGreaterThan(0)
  })

  it('should generate nonce header', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: true,
    })

    const headers = protection.generateProtectedHeaders()

    expect(headers['X-Nonce']).toBeDefined()
    expect(headers['X-Nonce'].length).toBe(32)
  })

  it('should generate both timestamp and nonce headers', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      enableNonce: true,
    })

    const headers = protection.generateProtectedHeaders()

    expect(headers['X-Timestamp']).toBeDefined()
    expect(headers['X-Nonce']).toBeDefined()
  })

  it('should use custom header names', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      timestampHeader: 'X-Custom-Timestamp',
      enableNonce: true,
      nonceHeader: 'X-Custom-Nonce',
    })

    const headers = protection.generateProtectedHeaders()

    expect(headers['X-Custom-Timestamp']).toBeDefined()
    expect(headers['X-Custom-Nonce']).toBeDefined()
    expect(headers['X-Timestamp']).toBeUndefined()
    expect(headers['X-Nonce']).toBeUndefined()
  })

  it('should validate valid timestamp', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      timestampWindow: 5 * 60 * 1000,
      enableNonce: false,
    })

    const timestamp = Date.now().toString()
    const result = protection.validateRequest({ 'X-Timestamp': timestamp })

    expect(result.valid).toBe(true)
    expect(result.error).toBeUndefined()
  })

  it('should reject missing timestamp', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      enableNonce: false,
    })

    const result = protection.validateRequest({})

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Missing required timestamp header')
  })

  it('should reject invalid timestamp format', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      enableNonce: false,
    })

    const result = protection.validateRequest({ 'X-Timestamp': 'invalid' })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Invalid timestamp format')
  })

  it('should reject expired timestamp', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      timestampWindow: 5 * 60 * 1000,
      enableNonce: false,
    })

    const expiredTimestamp = (Date.now() - 10 * 60 * 1000).toString()
    const result = protection.validateRequest({
      'X-Timestamp': expiredTimestamp,
    })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Request timestamp expired')
  })

  it('should validate valid nonce', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: true,
    })

    const nonce = 'abc123def456789012345678901234'
    const result = protection.validateRequest({ 'X-Nonce': nonce })

    expect(result.valid).toBe(true)
  })

  it('should reject missing nonce', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: true,
    })

    const result = protection.validateRequest({})

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Missing required nonce header')
  })

  it('should reject reused nonce', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: true,
    })

    const nonce = 'reuseable12345678901234567890123'
    protection.validateRequest({ 'X-Nonce': nonce })

    const result = protection.validateRequest({ 'X-Nonce': nonce })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Nonce already used')
  })

  it('should clear nonce cache', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: true,
    })

    const nonce = 'clearable1234567890123456789012'
    protection.validateRequest({ 'X-Nonce': nonce })
    protection.clearNonceCache()

    const result = protection.validateRequest({ 'X-Nonce': nonce })

    expect(result.valid).toBe(true)
  })

  it('should allow disabling timestamp validation', () => {
    const protection = new ReplayProtection({
      enableTimestamp: false,
      enableNonce: false,
    })

    const result = protection.validateRequest({})

    expect(result.valid).toBe(true)
  })

  it('should update timestamp window dynamically', () => {
    const protection = new ReplayProtection({
      enableTimestamp: true,
      timestampWindow: 5 * 60 * 1000,
      enableNonce: false,
    })

    protection.setTimestampWindow(10 * 60 * 1000)

    const oldTimestamp = (Date.now() - 8 * 60 * 1000).toString()
    const result = protection.validateRequest({ 'X-Timestamp': oldTimestamp })

    expect(result.valid).toBe(true)
  })

  it('should export default instance', () => {
    expect(ReplayProtection).toBeDefined()
  })
})
