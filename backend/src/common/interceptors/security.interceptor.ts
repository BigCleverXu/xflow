import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SanitizationService } from '../services/sanitization.service';

const SENSITIVE_PATTERNS = [
  /password/i,
  /secret/i,
  /token/i,
  /api[_-]?key/i,
  /authorization/i,
  /credential/i,
  /private[_-]?key/i,
];

function containsSensitiveKey(key: string): boolean {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(key));
}

function maskSensitiveValue(value: any): any {
  if (typeof value === 'string' && value.length > 4) {
    return value.substring(0, 2) + '****' + value.substring(value.length - 2);
  }
  return '[REDACTED]';
}

function sanitizeResponseData(data: any): any {
  if (data === null || data === undefined) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeResponseData(item));
  }

  if (typeof data === 'object') {
    if (data instanceof Date) {
      return data.toISOString();
    }

    const sanitized: any = {};
    for (const key of Object.keys(data)) {
      if (containsSensitiveKey(key)) {
        sanitized[key] = maskSensitiveValue(data[key]);
      } else if (typeof data[key] === 'object') {
        sanitized[key] = sanitizeResponseData(data[key]);
      } else {
        sanitized[key] = data[key];
      }
    }
    return sanitized;
  }

  return data;
}

@Injectable()
export class SecurityInterceptor implements NestInterceptor {
  constructor(private readonly sanitizationService: SanitizationService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        return sanitizeResponseData(data);
      }),
    );
  }
}
