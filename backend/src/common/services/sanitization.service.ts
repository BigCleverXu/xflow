import { Injectable } from '@nestjs/common';

@Injectable()
export class SanitizationService {
  private readonly htmlEscapeMap: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };

  sanitize(dirty: string | any): string | any {
    if (typeof dirty === 'string') {
      return this.escapeHtml(dirty);
    }

    if (typeof dirty === 'object' && dirty !== null) {
      const sanitized: any = {};
      for (const key of Object.keys(dirty)) {
        sanitized[key] = this.sanitize(dirty[key]);
      }
      return sanitized;
    }

    return dirty;
  }

  escapeHtml(unsafe: string): string {
    return unsafe.replace(/[&<>"']/g, (char) => this.htmlEscapeMap[char]);
  }

  stripHtml(dirty: string): string {
    return dirty.replace(/<[^>]*>/g, '');
  }

  escapeRegex(unsafe: string): string {
    return unsafe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
