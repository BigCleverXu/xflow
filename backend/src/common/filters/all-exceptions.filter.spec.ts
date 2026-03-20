import { AllExceptionsFilter } from './all-exceptions.filter';
import { HttpException, ArgumentsHost } from '@nestjs/common';
import { Request, Response } from 'express';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockHost: Partial<ArgumentsHost>;

  beforeEach(() => {
    filter = new AllExceptionsFilter();

    mockRequest = {
      method: 'POST',
      url: '/api/test',
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue('test-agent'),
      headers: {
        'user-agent': 'test-agent',
      },
    } as unknown as Request;

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      setHeader: jest.fn(),
    } as unknown as Response;

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
        getResponse: jest.fn().mockReturnValue(mockResponse),
      }),
    } as unknown as ArgumentsHost;
  });

  describe('exception handling', () => {
    it('should handle HttpException and set X-Request-Id header', () => {
      const exception = new HttpException('Bad Request', 400);

      filter.catch(exception, mockHost as ArgumentsHost);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'X-Request-Id',
        expect.stringContaining('err_'),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 500,
          message: 'Bad Request',
        }),
      );
    });

    it('should handle Error exception', () => {
      const exception = new Error('Something went wrong');

      filter.catch(exception, mockHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 500,
          message: 'Something went wrong',
        }),
      );
    });

    it('should handle string exception', () => {
      const exception = 'Unknown error occurred' as unknown;

      filter.catch(exception, mockHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: '服务器内部错误',
        }),
      );
    });

    it('should handle null exception', () => {
      const exception = null as unknown;

      filter.catch(exception, mockHost as ArgumentsHost);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });

  describe('X-Request-Id generation', () => {
    it('should use existing request ID from headers if present', () => {
      mockRequest.headers = {
        'x-request-id': 'custom-request-id',
      } as any;

      const exception = new HttpException('Error', 500);

      filter.catch(exception, mockHost as ArgumentsHost);

      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'X-Request-Id',
        'custom-request-id',
      );
    });
  });
});
