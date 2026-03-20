import { SanitizationService } from './sanitization.service';

describe('SanitizationService', () => {
  let service: SanitizationService;

  beforeEach(() => {
    service = new SanitizationService();
  });

  describe('escapeHtml', () => {
    it('should escape HTML special characters', () => {
      const input = '<script>alert("XSS")</script>';
      const result = service.escapeHtml(input);
      expect(result).toContain('&lt;');
      expect(result).toContain('&gt;');
      expect(result).toContain('&quot;');
    });

    it('should escape ampersand', () => {
      expect(service.escapeHtml('foo & bar')).toBe('foo &amp; bar');
    });

    it('should escape single quotes', () => {
      expect(service.escapeHtml("it's a test")).toBe('it&#039;s a test');
    });

    it('should handle empty string', () => {
      expect(service.escapeHtml('')).toBe('');
    });

    it('should handle string with no special characters', () => {
      expect(service.escapeHtml('hello world')).toBe('hello world');
    });

    it('should escape greater than sign', () => {
      expect(service.escapeHtml('a > b')).toBe('a &gt; b');
    });

    it('should escape less than sign', () => {
      expect(service.escapeHtml('a < b')).toBe('a &lt; b');
    });
  });

  describe('stripHtml', () => {
    it('should remove all HTML tags', () => {
      const input = '<p>Hello <strong>World</strong></p>';
      const expected = 'Hello World';
      expect(service.stripHtml(input)).toBe(expected);
    });

    it('should handle string with no HTML tags', () => {
      expect(service.stripHtml('hello world')).toBe('hello world');
    });

    it('should handle empty string', () => {
      expect(service.stripHtml('')).toBe('');
    });

    it('should handle nested tags', () => {
      const input = '<div><p><span>text</span></p></div>';
      expect(service.stripHtml(input)).toBe('text');
    });
  });

  describe('sanitize', () => {
    it('should escape HTML in string input', () => {
      const input = '<script>alert(1)</script>';
      expect(service.sanitize(input)).toContain('&lt;');
    });

    it('should recursively sanitize object values', () => {
      const input = {
        name: '<b>test</b>',
        description: 'normal text',
      };
      const result = service.sanitize(input);
      expect(result.name).toContain('&lt;b&gt;');
      expect(result.description).toBe('normal text');
    });

    it('should handle array input', () => {
      const input = ['<p>item1</p>', '<script>alert(1)</script>'];
      const result = service.sanitize(input);
      expect(result[0]).toContain('&lt;p&gt;');
      expect(result[1]).toContain('&lt;script&gt;');
    });

    it('should handle null input', () => {
      expect(service.sanitize(null)).toBeNull();
    });

    it('should handle undefined input', () => {
      expect(service.sanitize(undefined)).toBeUndefined();
    });

    it('should handle number input', () => {
      expect(service.sanitize(123)).toBe(123);
    });

    it('should handle boolean input', () => {
      expect(service.sanitize(true)).toBe(true);
    });
  });

  describe('escapeRegex', () => {
    it('should escape regex special characters', () => {
      const input = 'foo.bar*baz?qux';
      const result = service.escapeRegex(input);
      expect(result).toBe('foo\\.bar\\*baz\\?qux');
    });

    it('should escape brackets', () => {
      const input = 'foo[0]';
      expect(service.escapeRegex(input)).toBe('foo\\[0\\]');
    });

    it('should escape parentheses', () => {
      const input = 'foo(bar)';
      expect(service.escapeRegex(input)).toBe('foo\\(bar\\)');
    });

    it('should handle string with no special characters', () => {
      expect(service.escapeRegex('hello')).toBe('hello');
    });

    it('should escape backslash', () => {
      const input = 'foo\\bar';
      expect(service.escapeRegex(input)).toBe('foo\\\\bar');
    });
  });
});
