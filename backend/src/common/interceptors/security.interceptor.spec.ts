import { SecurityInterceptor } from './security.interceptor';
import { SanitizationService } from '../services/sanitization.service';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';

describe('SecurityInterceptor', () => {
  let interceptor: SecurityInterceptor;
  let mockSanitizationService: jest.Mocked<Partial<SanitizationService>>;

  beforeEach(() => {
    mockSanitizationService = {
      sanitize: jest.fn((dirty) => dirty),
    };

    interceptor = new SecurityInterceptor(
      mockSanitizationService as SanitizationService,
    );
  });

  describe('response data sanitization', () => {
    it('should mask sensitive password fields', (done) => {
      const responseData = {
        id: '123',
        password: 'secret123',
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.password).toBe('se****23');
          done();
        },
        error: done.fail,
      });
    });

    it('should mask API key fields', (done) => {
      const responseData = {
        name: 'test',
        api_key: 'abcd1234efgh',
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.api_key).toBe('ab****gh');
          done();
        },
        error: done.fail,
      });
    });

    it('should mask token fields', (done) => {
      const responseData = {
        token: 'abc123456789xyz',
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.token).toBe('ab****yz');
          done();
        },
        error: done.fail,
      });
    });

    it('should not mask non-sensitive fields', (done) => {
      const responseData = {
        name: 'John Doe',
        email: 'john@example.com',
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.name).toBe('John Doe');
          expect(result.email).toBe('john@example.com');
          done();
        },
        error: done.fail,
      });
    });

    it('should handle nested objects with sensitive data', (done) => {
      const responseData = {
        user: {
          name: 'test',
          password: 'secret123',
        },
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.user.name).toBe('test');
          expect(result.user.password).toBe('se****23');
          done();
        },
        error: done.fail,
      });
    });

    it('should handle arrays with sensitive data', (done) => {
      const responseData = [
        { id: 1, secret: 'aaa123bbb' },
        { id: 2, secret: 'ccc456ddd' },
      ];

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result[0].secret).toBe('aa****bb');
          expect(result[1].secret).toBe('cc****dd');
          done();
        },
        error: done.fail,
      });
    });

    it('should handle null response data', (done) => {
      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(null),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toBeNull();
          done();
        },
        error: done.fail,
      });
    });

    it('should convert Date objects to ISO string format', (done) => {
      const testDate = new Date('2024-01-15T10:30:00.000Z');
      const responseData = {
        id: '123',
        createdAt: testDate,
        updatedAt: testDate,
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.createdAt).toBe('2024-01-15T10:30:00.000Z');
          expect(result.updatedAt).toBe('2024-01-15T10:30:00.000Z');
          done();
        },
        error: done.fail,
      });
    });

    it('should handle Date objects in nested structures', (done) => {
      const testDate = new Date('2024-03-20T12:00:00.000Z');
      const responseData = {
        workflow: {
          id: 'wf-123',
          createdAt: testDate,
          updatedAt: testDate,
        },
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.workflow.createdAt).toBe('2024-03-20T12:00:00.000Z');
          expect(result.workflow.updatedAt).toBe('2024-03-20T12:00:00.000Z');
          done();
        },
        error: done.fail,
      });
    });

    it('should handle Date objects in arrays', (done) => {
      const testDate = new Date('2024-06-15T08:00:00.000Z');
      const responseData = {
        items: [
          { id: '1', createdAt: testDate },
          { id: '2', createdAt: testDate },
        ],
      };

      const mockContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getResponse: jest.fn().mockReturnValue({}),
          getRequest: jest.fn().mockReturnValue({}),
        }),
      } as unknown as ExecutionContext;

      const mockCallHandler: CallHandler = {
        handle: () => of(responseData),
      };

      interceptor.intercept(mockContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.items[0].createdAt).toBe('2024-06-15T08:00:00.000Z');
          expect(result.items[1].createdAt).toBe('2024-06-15T08:00:00.000Z');
          done();
        },
        error: done.fail,
      });
    });
  });
});
