export class HttpClientError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly responseData?: any,
    public readonly requestConfig?: any,
  ) {
    super(message);
    this.name = 'HttpClientError';
  }

  toJSON(): object {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      responseData: this.responseData,
      requestConfig: this.requestConfig,
    };
  }
}
