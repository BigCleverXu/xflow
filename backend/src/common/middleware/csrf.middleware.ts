import {
  Injectable,
  NestMiddleware,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

const CSRF_TOKEN_LENGTH = 32;

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private csrfTokens: Map<string, { token: string; expiresAt: number }> =
    new Map();

  use(req: Request, res: Response, next: NextFunction): void {
    if (
      req.method === 'GET' ||
      req.method === 'OPTIONS' ||
      req.method === 'HEAD'
    ) {
      this.generateCsrfToken(req, res);
      return next();
    }

    const csrfTokenFromHeader = req.headers['x-csrf-token'] as string;
    const csrfTokenFromCookie = req.cookies?.csrf_token as string;
    const csrfToken = csrfTokenFromHeader || csrfTokenFromCookie;

    if (!csrfToken) {
      throw new HttpException('CSRF token missing', HttpStatus.FORBIDDEN);
    }

    const sessionId = this.getSessionId(req);
    const storedToken = this.csrfTokens.get(sessionId);

    if (!storedToken || storedToken.token !== csrfToken) {
      throw new HttpException('Invalid CSRF token', HttpStatus.FORBIDDEN);
    }

    if (Date.now() > storedToken.expiresAt) {
      this.csrfTokens.delete(sessionId);
      throw new HttpException('CSRF token expired', HttpStatus.FORBIDDEN);
    }

    next();
  }

  private generateCsrfToken(req: Request, res: Response): void {
    const sessionId = this.getSessionId(req);
    const token = this.generateToken();
    const expiresAt = Date.now() + 3600000;

    this.csrfTokens.set(sessionId, { token, expiresAt });

    res.cookie('csrf_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 3600000,
    });

    res.setHeader('X-CSRF-Token', token);
  }

  private getSessionId(req: Request): string {
    const cookieHeader = req.headers.cookie || '';
    const cookies = cookieHeader.split(';').reduce(
      (acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
      },
      {} as Record<string, string>,
    );

    return cookies['session_id'] || req.ip || uuidv4();
  }

  private generateToken(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < CSRF_TOKEN_LENGTH; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
}
