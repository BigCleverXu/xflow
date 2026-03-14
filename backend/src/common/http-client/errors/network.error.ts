import { HttpClientError } from './http-client.error';

export class NetworkError extends HttpClientError {
  constructor(message: string, requestConfig?: any) {
    super(message, 'NETWORK_ERROR', undefined, undefined, requestConfig);
    this.name = 'NetworkError';
  }
}
