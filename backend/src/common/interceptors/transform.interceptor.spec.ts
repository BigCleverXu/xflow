import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { of } from 'rxjs';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;
  let mockExecutionContext: ExecutionContext;
  let mockCallHandler: CallHandler;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
    mockExecutionContext = {} as ExecutionContext;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  describe('intercept', () => {
    it('should transform simple data to ApiResponse format', (done) => {
      const testData = { id: 1, name: 'test' };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should transform null data to ApiResponse format', (done) => {
      mockCallHandler = {
        handle: () => of(null),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: null,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should transform undefined data to ApiResponse format', (done) => {
      mockCallHandler = {
        handle: () => of(undefined),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: undefined,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should transform string data to ApiResponse format', (done) => {
      mockCallHandler = {
        handle: () => of('test string'),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: 'test string',
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should transform array data to ApiResponse format', (done) => {
      const testData = [1, 2, 3];
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should transform paginated data to ApiResponse format with totalPages', (done) => {
      const paginatedData = {
        items: [{ id: 1 }, { id: 2 }],
        total: 100,
        page: 1,
        limit: 10,
        totalPages: 10,
      };
      mockCallHandler = {
        handle: () => of(paginatedData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: paginatedData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should calculate totalPages when not provided', (done) => {
      const paginatedData = {
        items: [{ id: 1 }, { id: 2 }],
        total: 100,
        page: 1,
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(paginatedData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: {
              items: [{ id: 1 }, { id: 2 }],
              total: 100,
              page: 1,
              limit: 10,
              totalPages: 10,
            },
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should handle paginated data with empty items', (done) => {
      const paginatedData = {
        items: [],
        total: 0,
        page: 1,
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(paginatedData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: {
              items: [],
              total: 0,
              page: 1,
              limit: 10,
              totalPages: 0,
            },
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should not treat object with items array as paginated if missing required fields', (done) => {
      const testData = {
        items: [1, 2, 3],
        other: 'field',
      };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should not treat object as paginated if items is not array', (done) => {
      const testData = {
        items: 'not an array',
        total: 100,
        page: 1,
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should not treat object as paginated if total is not number', (done) => {
      const testData = {
        items: [1, 2, 3],
        total: '100',
        page: 1,
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should not treat object as paginated if page is not number', (done) => {
      const testData = {
        items: [1, 2, 3],
        total: 100,
        page: '1',
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should not treat object as paginated if limit is not number', (done) => {
      const testData = {
        items: [1, 2, 3],
        total: 100,
        page: 1,
        limit: '10',
      };
      mockCallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            code: 0,
            message: 'success',
            data: testData,
          });
          done();
        },
        error: done.fail,
      });
    });

    it('should handle paginated data with ceiling calculation for totalPages', (done) => {
      const paginatedData = {
        items: [{ id: 1 }],
        total: 95,
        page: 1,
        limit: 10,
      };
      mockCallHandler = {
        handle: () => of(paginatedData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result.data.totalPages).toBe(10);
          done();
        },
        error: done.fail,
      });
    });
  });
});
