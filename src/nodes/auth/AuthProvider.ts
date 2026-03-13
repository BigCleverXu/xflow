import type {
  AuthProvider,
  AuthConfig,
  AuthResult,
  AuthType,
} from '@/types/node/auth'

function btoaEncode(str: string): string {
  return btoa(str)
}

function atobDecode(str: string): string {
  return atob(str)
}

class AuthProviderRegistryImpl {
  private providers: Map<AuthType, AuthProvider> = new Map()

  registerAuthProvider(provider: AuthProvider): void {
    if (this.providers.has(provider.type)) {
      console.warn(
        `Auth provider for type "${provider.type}" is already registered, overwriting...`,
      )
    }
    this.providers.set(provider.type, provider)
  }

  getAuthProvider(type: AuthType): AuthProvider | undefined {
    return this.providers.get(type)
  }

  getAllProviders(): AuthType[] {
    return Array.from(this.providers.keys())
  }

  hasProvider(type: AuthType): boolean {
    return this.providers.has(type)
  }
}

class BearerAuthProvider implements AuthProvider {
  readonly type: AuthType = 'bearer'

  applyAuth(config: AuthConfig, executionStore: any): AuthResult {
    const token = this.getToken(config, executionStore)

    if (!token) {
      return {
        isValid: false,
        error: {
          code: 'AUTH_MISSING',
          message: 'Bearer token is required but not provided',
        },
      }
    }

    if (config.authSource === 'header') {
      return {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        isValid: true,
      }
    }

    return {
      query: {
        [config.authKey || 'access_token']: token,
      },
      isValid: true,
    }
  }

  validateToken(token: string): boolean {
    return !!token && token.length > 0
  }

  private getToken(
    config: AuthConfig,
    executionStore: any,
  ): string | undefined {
    if (config.tokenSource === 'fixed') {
      return config.tokenValue
    }

    if (config.tokenSource === 'variable' && config.tokenVariable) {
      return executionStore?.getVariable?.(config.tokenVariable)
    }

    return config.tokenValue
  }
}

class BasicAuthProvider implements AuthProvider {
  readonly type: AuthType = 'basic'

  applyAuth(config: AuthConfig, executionStore: any): AuthResult {
    const credentials = this.getCredentials(config, executionStore)

    if (!credentials) {
      return {
        isValid: false,
        error: {
          code: 'AUTH_MISSING',
          message: 'Basic auth credentials are required but not provided',
        },
      }
    }

    const encoded = btoaEncode(
      `${credentials.username}:${credentials.password}`,
    )

    if (config.authSource === 'header') {
      return {
        headers: {
          Authorization: `Basic ${encoded}`,
        },
        isValid: true,
      }
    }

    return {
      query: {
        [config.authKey || 'auth']: encoded,
      },
      isValid: true,
    }
  }

  validateToken(token: string): boolean {
    if (!token) return false
    try {
      const decoded = atobDecode(token)
      return decoded.includes(':')
    } catch {
      return false
    }
  }

  private getCredentials(
    config: AuthConfig,
    executionStore: any,
  ): { username: string; password: string } | undefined {
    if (config.tokenSource === 'fixed' && config.tokenValue) {
      try {
        const decoded = atobDecode(config.tokenValue)
        const [username, password] = decoded.split(':')
        if (username && password) {
          return { username, password }
        }
      } catch {
        return undefined
      }
    }

    if (config.tokenSource === 'variable' && config.tokenVariable) {
      const variableValue = executionStore?.getVariable?.(config.tokenVariable)
      if (variableValue) {
        try {
          const decoded = atobDecode(variableValue)
          const [username, password] = decoded.split(':')
          if (username && password) {
            return { username, password }
          }
        } catch {
          return undefined
        }
      }
    }

    return undefined
  }
}

const registry = new AuthProviderRegistryImpl()

registry.registerAuthProvider(new BearerAuthProvider())
registry.registerAuthProvider(new BasicAuthProvider())

export const authProviderRegistry = registry

export { AuthProviderRegistryImpl, BearerAuthProvider, BasicAuthProvider }
