import {
  toTimestamp17,
  fromTimestamp17,
  formatTimestamp17,
} from './timestamp.util';

describe('timestamp.util', () => {
  describe('toTimestamp17', () => {
    it('should convert Date to 17-character timestamp string', () => {
      const date = new Date(2024, 0, 15, 10, 30, 45, 123);
      const result = toTimestamp17(date);

      expect(result).toBe('20240115103045123');
      expect(result.length).toBe(17);
    });

    it('should pad single digit values with zeros', () => {
      const date = new Date(2024, 0, 5, 5, 5, 5, 5);
      const result = toTimestamp17(date);

      expect(result).toBe('20240105050505005');
    });

    it('should handle midnight', () => {
      const date = new Date(2024, 0, 1, 0, 0, 0, 0);
      const result = toTimestamp17(date);

      expect(result).toBe('20240101000000000');
    });

    it('should handle end of day', () => {
      const date = new Date(2024, 11, 31, 23, 59, 59, 999);
      const result = toTimestamp17(date);

      expect(result).toBe('20241231235959999');
    });

    it('should throw error for invalid date', () => {
      const invalidDate = new Date('invalid');

      expect(() => toTimestamp17(invalidDate)).toThrow('Invalid date input');
    });

    it('should throw error for non-Date input', () => {
      expect(() => toTimestamp17('not a date' as any)).toThrow(
        'Invalid date input',
      );
    });

    it('should throw error for null input', () => {
      expect(() => toTimestamp17(null as any)).toThrow('Invalid date input');
    });

    it('should throw error for undefined input', () => {
      expect(() => toTimestamp17(undefined as any)).toThrow(
        'Invalid date input',
      );
    });

    it('should throw error for number input', () => {
      expect(() => toTimestamp17(123456789 as any)).toThrow(
        'Invalid date input',
      );
    });
  });

  describe('fromTimestamp17', () => {
    it('should convert 17-character timestamp string to Date', () => {
      const timestamp = '20240115103045123';
      const result = fromTimestamp17(timestamp);

      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(15);
      expect(result.getHours()).toBe(10);
      expect(result.getMinutes()).toBe(30);
      expect(result.getSeconds()).toBe(45);
      expect(result.getMilliseconds()).toBe(123);
    });

    it('should handle timestamp with zeros', () => {
      const timestamp = '20240101000000000';
      const result = fromTimestamp17(timestamp);

      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(1);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it('should handle end of year timestamp', () => {
      const timestamp = '20241231235959999';
      const result = fromTimestamp17(timestamp);

      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(11);
      expect(result.getDate()).toBe(31);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getMilliseconds()).toBe(999);
    });

    it('should throw error for empty string', () => {
      expect(() => fromTimestamp17('')).toThrow(
        'Invalid timestamp: must be 17 characters',
      );
    });

    it('should throw error for null input', () => {
      expect(() => fromTimestamp17(null as any)).toThrow(
        'Invalid timestamp: must be 17 characters',
      );
    });

    it('should throw error for undefined input', () => {
      expect(() => fromTimestamp17(undefined as any)).toThrow(
        'Invalid timestamp: must be 17 characters',
      );
    });

    it('should throw error for timestamp with wrong length', () => {
      expect(() => fromTimestamp17('2024011510304512')).toThrow(
        'Invalid timestamp: must be 17 characters',
      );
    });

    it('should throw error for timestamp with too many characters', () => {
      expect(() => fromTimestamp17('202401151030451234')).toThrow(
        'Invalid timestamp: must be 17 characters',
      );
    });
  });

  describe('formatTimestamp17', () => {
    it('should format timestamp with default format', () => {
      const timestamp = '20240115103045123';
      const result = formatTimestamp17(timestamp);

      expect(result).toBe('2024-01-15 10:30:45.123');
    });

    it('should format timestamp with custom format YYYY/MM/DD', () => {
      const timestamp = '20240115103045123';
      const result = formatTimestamp17(timestamp, 'YYYY/MM/DD');

      expect(result).toBe('2024/01/15');
    });

    it('should format timestamp with custom format HH:mm:ss', () => {
      const timestamp = '20240115103045123';
      const result = formatTimestamp17(timestamp, 'HH:mm:ss');

      expect(result).toBe('10:30:45');
    });

    it('should format timestamp with all placeholders', () => {
      const timestamp = '20240115103045123';
      const result = formatTimestamp17(
        timestamp,
        'YYYY-MM-DD HH:mm:ss.SSS',
      );

      expect(result).toBe('2024-01-15 10:30:45.123');
    });

    it('should format timestamp with custom separator', () => {
      const timestamp = '20240115103045123';
      const result = formatTimestamp17(timestamp, 'YYYY.MM.DD_HH-mm-ss');

      expect(result).toBe('2024.01.15_10-30-45');
    });

    it('should handle timestamp with zeros', () => {
      const timestamp = '20240101000000000';
      const result = formatTimestamp17(timestamp);

      expect(result).toBe('2024-01-01 00:00:00.000');
    });

    it('should handle timestamp with max values', () => {
      const timestamp = '20241231235959999';
      const result = formatTimestamp17(timestamp);

      expect(result).toBe('2024-12-31 23:59:59.999');
    });

    it('should propagate error for invalid timestamp', () => {
      expect(() => formatTimestamp17('invalid')).toThrow();
    });

    it('should propagate error for wrong length timestamp', () => {
      expect(() => formatTimestamp17('2024011510304512')).toThrow();
    });
  });

  describe('round-trip conversion', () => {
    it('should correctly round-trip a date', () => {
      const originalDate = new Date(2024, 5, 15, 14, 30, 45, 123);
      const timestamp = toTimestamp17(originalDate);
      const convertedDate = fromTimestamp17(timestamp);

      expect(convertedDate.getTime()).toBe(originalDate.getTime());
    });

    it('should correctly round-trip multiple dates', () => {
      const dates = [
        new Date(2024, 0, 1, 0, 0, 0, 0),
        new Date(2024, 11, 31, 23, 59, 59, 999),
        new Date(2024, 6, 15, 12, 30, 30, 500),
      ];

      dates.forEach((date) => {
        const timestamp = toTimestamp17(date);
        const convertedDate = fromTimestamp17(timestamp);
        expect(convertedDate.getTime()).toBe(date.getTime());
      });
    });
  });
});
