import { HttpClientError } from '@/common/http-client/errors/http-client.error';

export class TimeoutError extends HttpClientError {
  constructor(timeout: number, requestConfig?: any) {
    super(
      `Request timeout after ${timeout}ms`,
      'TIMEOUT_ERROR',
      undefined,
      undefined,
      requestConfig,
    );
    this.name = 'TimeoutError';
  }
}
