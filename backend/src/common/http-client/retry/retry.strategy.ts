import { Logger } from '@nestjs/common';
import { AxiosError } from 'axios';
import axiosRetry from 'axios-retry';

const logger = new Logger('RetryStrategy');

export interface RetryConfig {
  retries: number;
  retryDelay: number;
  retryCondition?: (error: AxiosError) => boolean;
  onRetry?: (retryCount: number, error: AxiosError, requestConfig: any) => void;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  retries: 3,
  retryDelay: 1000,
  retryCondition: (error: AxiosError) => {
    if (!error.response) {
      return true;
    }

    if (error.response.status >= 500) {
      return true;
    }

    if (error.response.status === 429) {
      return true;
    }

    if (error.response.status === 408) {
      return true;
    }

    return false;
  },
  onRetry: (retryCount: number, error: AxiosError, requestConfig: any) => {
    logger.warn(
      `[HTTP Retry] Attempt ${retryCount} for ${requestConfig.method?.toUpperCase()} ${requestConfig.url} - Error: ${error.message}`,
    );
  },
};

export function setupRetryStrategy(
  instance: any,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
): void {
  axiosRetry(instance, {
    retries: config.retries,
    retryDelay: (retryCount: number) => {
      const delay = Math.min(
        config.retryDelay * Math.pow(2, retryCount - 1),
        30000,
      );
      return delay;
    },
    retryCondition: config.retryCondition,
    onRetry: config.onRetry,
  });
}
