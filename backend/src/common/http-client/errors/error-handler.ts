import { AxiosError } from 'axios';
import { HttpClientError } from '@/common/http-client/errors/http-client.error';
import { TimeoutError } from '@/common/http-client/errors/timeout.error';
import { NetworkError } from '@/common/http-client/errors/network.error';
import { ServerError } from '@/common/http-client/errors/server.error';

export class ErrorHandler {
  static handle(error: AxiosError): HttpClientError {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return new TimeoutError(error.config?.timeout || 0, error.config);
    }

    if (!error.response) {
      return new NetworkError(error.message || 'Network error', error.config);
    }

    if (error.response.status >= 500) {
      return new ServerError(
        error.response.status,
        error.response.statusText,
        error.response.data,
        error.config,
      );
    }

    return new HttpClientError(
      error.response.statusText || error.message,
      'HTTP_ERROR',
      error.response.status,
      error.response.data,
      error.config,
    );
  }

  static isRetryable(error: HttpClientError): boolean {
    if (error instanceof NetworkError) {
      return true;
    }

    if (error instanceof TimeoutError) {
      return true;
    }

    if (error instanceof ServerError && error.statusCode) {
      return error.statusCode >= 500 || error.statusCode === 429;
    }

    return false;
  }

  static classify(
    error: AxiosError,
  ): 'network' | 'timeout' | 'server' | 'client' | 'unknown' {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return 'timeout';
    }

    if (!error.response) {
      return 'network';
    }

    if (error.response.status >= 500) {
      return 'server';
    }

    if (error.response.status >= 400) {
      return 'client';
    }

    return 'unknown';
  }
}
