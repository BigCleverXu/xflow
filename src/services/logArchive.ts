import type { LogEntry, LogLevel, LogCategory } from '@/types/model/log'

export interface ExportOptions {
  pretty?: boolean
  includeMetadata?: boolean
  timezone?: string
}

export interface ArchiveMetadata {
  exportedAt: string
  totalLogs: number
  levelStats: Record<LogLevel, number>
  categoryStats: Record<LogCategory | 'UNCATEGORIZED', number>
  dateRange: {
    start: string | null
    end: string | null
  }
}

export interface ArchiveStats {
  totalExports: number
  lastExportAt: string | null
  totalLogsExported: number
  exportsByFormat: {
    json: number
    csv: number
  }
}

class LogArchiveService {
  private stats: ArchiveStats = {
    totalExports: 0,
    lastExportAt: null,
    totalLogsExported: 0,
    exportsByFormat: {
      json: 0,
      csv: 0
    }
  }

  private readonly STORAGE_KEY = 'log-archive-stats'

  constructor() {
    this.loadStats()
  }

  private loadStats(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      if (stored) {
        this.stats = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to load archive stats:', e)
    }
  }

  private saveStats(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.stats))
    } catch (e) {
      console.error('Failed to save archive stats:', e)
    }
  }

  private generateMetadata(logs: LogEntry[]): ArchiveMetadata {
    const levelStats: Record<LogLevel, number> = {
      DEBUG: 0,
      INFO: 0,
      WARNING: 0,
      ERROR: 0,
      FATAL: 0
    }

    const categoryStats: Record<LogCategory | 'UNCATEGORIZED', number> = {
      SYSTEM: 0,
      EXECUTION: 0,
      PERFORMANCE: 0,
      AUDIT: 0,
      UNCATEGORIZED: 0
    }

    let minDate: Date | undefined
    let maxDate: Date | undefined

    logs.forEach(log => {
      levelStats[log.level]++

      if (log.category) {
        categoryStats[log.category]++
      } else {
        categoryStats['UNCATEGORIZED']++
      }

      const logDate = new Date(log.timestamp)
      if (!minDate || logDate < minDate) {
        minDate = logDate
      }
      if (!maxDate || logDate > maxDate) {
        maxDate = logDate
      }
    })

    return {
      exportedAt: new Date().toISOString(),
      totalLogs: logs.length,
      levelStats,
      categoryStats,
      dateRange: {
        start: minDate ? minDate.toISOString() : null,
        end: maxDate ? maxDate.toISOString() : null
      }
    }
  }

  exportToJson(logs: LogEntry[], options: ExportOptions = {}): string {
    const { pretty = true, includeMetadata = true } = options

    const metadata = this.generateMetadata(logs)

    const exportData = includeMetadata
      ? {
          metadata,
          logs: logs.map(log => ({
            ...log,
            timestamp:
              log.timestamp instanceof Date
                ? log.timestamp.toISOString()
                : new Date(log.timestamp).toISOString()
          }))
        }
      : logs.map(log => ({
          ...log,
          timestamp:
            log.timestamp instanceof Date
              ? log.timestamp.toISOString()
              : new Date(log.timestamp).toISOString()
        }))

    return pretty ? JSON.stringify(exportData, null, 2) : JSON.stringify(exportData)
  }

  exportToCsv(logs: LogEntry[], options: ExportOptions = {}): string {
    const { includeMetadata = true } = options

    const headers = ['id', 'timestamp', 'level', 'category', 'message', 'details']

    const escapeCsvField = (field: any): string => {
      if (field === null || field === undefined) {
        return ''
      }

      const str = typeof field === 'object' ? JSON.stringify(field) : String(field)

      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`
      }

      return str
    }

    const rows: string[] = []

    if (includeMetadata) {
      const metadata = this.generateMetadata(logs)
      rows.push(`# Export Metadata`)
      rows.push(`# Exported At: ${metadata.exportedAt}`)
      rows.push(`# Total Logs: ${metadata.totalLogs}`)
      rows.push(`# Date Range: ${metadata.dateRange.start || 'N/A'} - ${metadata.dateRange.end || 'N/A'}`)
      rows.push(`# Level Stats: DEBUG=${metadata.levelStats.DEBUG}, INFO=${metadata.levelStats.INFO}, WARNING=${metadata.levelStats.WARNING}, ERROR=${metadata.levelStats.ERROR}, FATAL=${metadata.levelStats.FATAL}`)
      rows.push('#')
    }

    rows.push(headers.join(','))

    logs.forEach(log => {
      const timestamp =
        log.timestamp instanceof Date
          ? log.timestamp.toISOString()
          : new Date(log.timestamp).toISOString()

      const row = [
        escapeCsvField(log.id),
        escapeCsvField(timestamp),
        escapeCsvField(log.level),
        escapeCsvField(log.category || ''),
        escapeCsvField(log.message),
        escapeCsvField(log.details || {})
      ]

      rows.push(row.join(','))
    })

    return rows.join('\n')
  }

  downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.style.display = 'none'

    document.body.appendChild(link)
    link.click()

    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  archiveLogs(logs: LogEntry[], format: 'json' | 'csv'): void {
    if (logs.length === 0) {
      console.warn('No logs to archive')
      return
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `logs-archive-${timestamp}.${format}`

    let content: string
    let mimeType: string

    if (format === 'json') {
      content = this.exportToJson(logs)
      mimeType = 'application/json'
    } else {
      content = this.exportToCsv(logs)
      mimeType = 'text/csv'
    }

    this.downloadFile(content, filename, mimeType)

    this.stats.totalExports++
    this.stats.lastExportAt = new Date().toISOString()
    this.stats.totalLogsExported += logs.length
    this.stats.exportsByFormat[format]++
    this.saveStats()
  }

  archiveByDateRange(
    logs: LogEntry[],
    startDate: Date,
    endDate: Date,
    format: 'json' | 'csv'
  ): void {
    const filteredLogs = logs.filter(log => {
      const logTime = new Date(log.timestamp)
      return logTime >= startDate && logTime <= endDate
    })

    if (filteredLogs.length === 0) {
      console.warn('No logs found in the specified date range')
      return
    }

    this.archiveLogs(filteredLogs, format)
  }

  archiveByCategory(logs: LogEntry[], category: LogCategory, format: 'json' | 'csv'): void {
    const filteredLogs = logs.filter(log => log.category === category)

    if (filteredLogs.length === 0) {
      console.warn(`No logs found for category: ${category}`)
      return
    }

    this.archiveLogs(filteredLogs, format)
  }

  archiveByLevel(logs: LogEntry[], level: LogLevel, format: 'json' | 'csv'): void {
    const filteredLogs = logs.filter(log => log.level === level)

    if (filteredLogs.length === 0) {
      console.warn(`No logs found for level: ${level}`)
      return
    }

    this.archiveLogs(filteredLogs, format)
  }

  getArchiveStats(): ArchiveStats {
    return { ...this.stats }
  }

  resetStats(): void {
    this.stats = {
      totalExports: 0,
      lastExportAt: null,
      totalLogsExported: 0,
      exportsByFormat: {
        json: 0,
        csv: 0
      }
    }
    this.saveStats()
  }

  generateFilename(prefix: string = 'logs', format: 'json' | 'csv'): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    return `${prefix}-${timestamp}.${format}`
  }

  previewExport(logs: LogEntry[], format: 'json' | 'csv', maxLines: number = 50): string {
    if (format === 'json') {
      const content = this.exportToJson(logs.slice(0, maxLines))
      const lines = content.split('\n')
      if (lines.length > maxLines) {
        return lines.slice(0, maxLines).join('\n') + '\n... (truncated)'
      }
      return content
    } else {
      const content = this.exportToCsv(logs.slice(0, maxLines))
      const lines = content.split('\n')
      if (lines.length > maxLines) {
        return lines.slice(0, maxLines).join('\n') + '\n... (truncated)'
      }
      return content
    }
  }
}

export const logArchiveService = new LogArchiveService()

export default LogArchiveService
