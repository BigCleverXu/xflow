import {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';

export interface LogEntry {
  requestId: string;
  method: string;
  url: string;
  status?: number;
  duration?: number;
  error?: string;
  timestamp: string;
}

export class LoggingInterceptor {
  private logs: LogEntry[] = [];

  setup(instance: AxiosInstance): void {
    instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      if (config.metadata) {
        this.logs.push({
          requestId: config.metadata.requestId,
          method: config.method?.toUpperCase() || 'UNKNOWN',
          url: config.url || '',
          timestamp: config.metadata.timestamp,
        });
      }
      return config;
    });

    instance.interceptors.response.use((response: AxiosResponse) => {
      const metadata = response.config.metadata;
      if (metadata) {
        const log = this.logs.find((l) => l.requestId === metadata.requestId);
        if (log) {
          log.status = response.status;
          log.duration = Date.now() - metadata.startTime;
        }
      }
      return response;
    });
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }

  clearLogs(): void {
    this.logs = [];
  }
}
