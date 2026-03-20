import { CsrfMiddleware } from './csrf.middleware';
import { Request, Response, NextFunction } from 'express';

describe('CsrfMiddleware', () => {
  let middleware: CsrfMiddleware;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    middleware = new CsrfMiddleware();

    mockRequest = {
      method: 'GET',
      ip: '127.0.0.1',
      headers: {},
    };

    mockResponse = {
      cookie: jest.fn(),
      setHeader: jest.fn(),
    };

    nextFunction = jest.fn();
  });

  describe('GET requests', () => {
    it('should generate CSRF token and set cookie for GET requests', () => {
      middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction,
      );

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'csrf_token',
        expect.any(String),
        expect.objectContaining({
          httpOnly: true,
          sameSite: 'strict',
        }),
      );
      expect(mockResponse.setHeader).toHaveBeenCalledWith(
        'X-CSRF-Token',
        expect.any(String),
      );
      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('POST requests', () => {
    it('should reject request without CSRF token', () => {
      mockRequest.method = 'POST';
      mockRequest.headers = {};

      expect(() => {
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          nextFunction,
        );
      }).toThrow('CSRF token missing');

      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject request with invalid CSRF token', () => {
      mockRequest.method = 'POST';
      mockRequest.headers = {
        'x-csrf-token': 'invalid-token',
      };

      expect(() => {
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          nextFunction,
        );
      }).toThrow('Invalid CSRF token');

      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should accept request with valid CSRF token from cookie', () => {
      mockRequest.method = 'POST';
      mockRequest.headers = {};
      mockRequest.cookies = { csrf_token: 'valid-csrf-token-12345678901234' };

      const middleware = new CsrfMiddleware();
      (middleware as any).csrfTokens.set('127.0.0.1', {
        token: 'valid-csrf-token-12345678901234',
        expiresAt: Date.now() + 3600000,
      });

      middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction,
      );

      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('OPTIONS requests', () => {
    it('should allow OPTIONS requests without token', () => {
      mockRequest.method = 'OPTIONS';

      middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction,
      );

      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('HEAD requests', () => {
    it('should allow HEAD requests without token', () => {
      mockRequest.method = 'HEAD';

      middleware.use(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction,
      );

      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('PUT requests', () => {
    it('should reject PUT request without CSRF token', () => {
      mockRequest.method = 'PUT';
      mockRequest.headers = {};

      expect(() => {
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          nextFunction,
        );
      }).toThrow('CSRF token missing');
    });
  });

  describe('DELETE requests', () => {
    it('should reject DELETE request without CSRF token', () => {
      mockRequest.method = 'DELETE';
      mockRequest.headers = {};

      expect(() => {
        middleware.use(
          mockRequest as Request,
          mockResponse as Response,
          nextFunction,
        );
      }).toThrow('CSRF token missing');
    });
  });
});
