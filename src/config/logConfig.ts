import type { LogLevel } from '@/types/model/log'

export interface LogConfig {
  maxMemoryLogs: number
  maxPersistedLogs: number
  retentionDays: number
  enablePersistence: boolean
  minLevel: LogLevel
  batchSize: number
  flushInterval: number
  enablePerformanceLog: boolean
}

export const DEFAULT_LOG_CONFIG: LogConfig = {
  maxMemoryLogs: 500,
  maxPersistedLogs: 10000,
  retentionDays: 7,
  enablePersistence: true,
  minLevel: 'DEBUG',
  batchSize: 50,
  flushInterval: 5000,
  enablePerformanceLog: true
}

const STORAGE_KEY = 'workflow-log-config'

class LogConfigManager {
  private config: LogConfig

  constructor() {
    this.config = this.loadConfig()
  }

  private loadConfig(): LogConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        return {
          ...DEFAULT_LOG_CONFIG,
          ...parsed
        }
      }
    } catch (e) {
      console.error('Failed to load log config:', e)
    }
    return { ...DEFAULT_LOG_CONFIG }
  }

  private saveConfig(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config))
    } catch (e) {
      console.error('Failed to save log config:', e)
    }
  }

  getConfig(): LogConfig {
    return { ...this.config }
  }

  setConfig(config: Partial<LogConfig>): void {
    this.config = {
      ...this.config,
      ...config
    }
    this.saveConfig()
  }

  resetConfig(): void {
    this.config = { ...DEFAULT_LOG_CONFIG }
    this.saveConfig()
  }
}

export const logConfigManager = new LogConfigManager()

export const getLogConfig = (): LogConfig => logConfigManager.getConfig()

export const setLogConfig = (config: Partial<LogConfig>): void => logConfigManager.setConfig(config)

export const resetLogConfig = (): void => logConfigManager.resetConfig()
