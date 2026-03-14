import { HttpClientError } from '@/common/http-client/errors/http-client.error';

export class ServerError extends HttpClientError {
  constructor(
    statusCode: number,
    message: string,
    responseData?: any,
    requestConfig?: any,
  ) {
    super(message, 'SERVER_ERROR', statusCode, responseData, requestConfig);
    this.name = 'ServerError';
  }
}
