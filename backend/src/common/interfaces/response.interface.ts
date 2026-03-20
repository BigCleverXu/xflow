export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export enum BusinessCode {
  SUCCESS = 0,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_ERROR = 500,
}

export class ResponseUtil {
  static success<T>(data: T, message = 'success'): ApiResponse<T> {
    return {
      code: BusinessCode.SUCCESS,
      message,
      data,
    };
  }

  static error(code: number, message: string): ApiResponse<null> {
    return {
      code,
      message,
      data: null,
    };
  }

  static paginated<T>(
    items: T[],
    total: number,
    page: number,
    limit: number,
  ): ApiResponse<PaginatedData<T>> {
    return {
      code: BusinessCode.SUCCESS,
      message: 'success',
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
