import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ApiResponse,
  PaginatedData,
  BusinessCode,
} from '@/common/interfaces/response.interface';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        if (this.isPaginatedData(data)) {
          return {
            code: BusinessCode.SUCCESS,
            message: 'success',
            data: {
              items: data.items,
              total: data.total,
              page: data.page,
              limit: data.limit,
              totalPages: data.totalPages ?? Math.ceil(data.total / data.limit),
            },
          } as ApiResponse<PaginatedData<any>> as ApiResponse<T>;
        }

        return {
          code: BusinessCode.SUCCESS,
          message: 'success',
          data,
        };
      }),
    );
  }

  private isPaginatedData(data: any): data is PaginatedData<any> {
    return (
      data !== null &&
      typeof data === 'object' &&
      Array.isArray(data.items) &&
      typeof data.total === 'number' &&
      typeof data.page === 'number' &&
      typeof data.limit === 'number'
    );
  }
}
