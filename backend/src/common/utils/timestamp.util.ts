export const toTimestamp17 = (date: Date): string => {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    throw new Error('Invalid date input');
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  const millisecond = String(date.getMilliseconds()).padStart(3, '0');
  return `${year}${month}${day}${hour}${minute}${second}${millisecond}`;
};

export const fromTimestamp17 = (timestamp: string): Date => {
  if (!timestamp || timestamp.length !== 17) {
    throw new Error('Invalid timestamp: must be 17 characters');
  }
  const year = parseInt(timestamp.substring(0, 4), 10);
  const month = parseInt(timestamp.substring(4, 6), 10) - 1;
  const day = parseInt(timestamp.substring(6, 8), 10);
  const hour = parseInt(timestamp.substring(8, 10), 10);
  const minute = parseInt(timestamp.substring(10, 12), 10);
  const second = parseInt(timestamp.substring(12, 14), 10);
  const millisecond = parseInt(timestamp.substring(14, 17), 10);
  const date = new Date(year, month, day, hour, minute, second, millisecond);
  if (isNaN(date.getTime())) {
    throw new Error('Invalid timestamp: cannot convert to valid date');
  }
  return date;
};

export const formatTimestamp17 = (
  timestamp: string,
  formatStr?: string,
): string => {
  const date = fromTimestamp17(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  const second = String(date.getSeconds()).padStart(2, '0');
  const millisecond = String(date.getMilliseconds()).padStart(3, '0');
  const format = formatStr || 'YYYY-MM-DD HH:mm:ss.SSS';
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
    .replace('SSS', millisecond);
};
