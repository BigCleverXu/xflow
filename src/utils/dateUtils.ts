import dayjs from 'dayjs'

export const now = () => dayjs()

export const unix = (timestamp: number) => dayjs.unix(timestamp)

export const parse = (date?: dayjs.ConfigType) => dayjs(date)

export const format = (date?: dayjs.ConfigType, formatStr?: string) =>
  dayjs(date).format(formatStr)

export const add = (
  date: dayjs.ConfigType,
  amount: number,
  unit?: dayjs.ManipulateType,
) => dayjs(date).add(amount, unit)

export const subtract = (
  date: dayjs.ConfigType,
  amount: number,
  unit?: dayjs.ManipulateType,
) => dayjs(date).subtract(amount, unit)

export const diff = (
  date1: dayjs.ConfigType,
  date2?: dayjs.ConfigType,
  unit?: boolean | string,
) => dayjs(date1).diff(date2, unit as any)

export const startOf = (date: dayjs.ConfigType, unit: dayjs.OpUnitType) =>
  dayjs(date).startOf(unit)

export const endOf = (date: dayjs.ConfigType, unit: dayjs.OpUnitType) =>
  dayjs(date).endOf(unit)

export const isBefore = (date: dayjs.ConfigType, compared?: dayjs.ConfigType) =>
  dayjs(date).isBefore(compared)

export const isAfter = (date: dayjs.ConfigType, compared?: dayjs.ConfigType) =>
  dayjs(date).isAfter(compared)

export const isSame = (
  date: dayjs.ConfigType,
  compared?: dayjs.ConfigType,
  unit?: dayjs.OpUnitType,
) => dayjs(date).isSame(compared, unit)

export const toDate = (date?: dayjs.ConfigType): Date => dayjs(date).toDate()

export const toISOString = (date?: dayjs.ConfigType): string =>
  dayjs(date).toISOString()

export const toMillis = (date?: dayjs.ConfigType): number =>
  dayjs(date).valueOf()

export const toSeconds = (date?: dayjs.ConfigType): number => dayjs(date).unix()

export const getYear = (date?: dayjs.ConfigType): number => dayjs(date).year()

export const getMonth = (date?: dayjs.ConfigType): number => dayjs(date).month()

export const getDate = (date?: dayjs.ConfigType): number => dayjs(date).date()

export const getDay = (date?: dayjs.ConfigType): number => dayjs(date).day()

export const getHour = (date?: dayjs.ConfigType): number => dayjs(date).hour()

export const getMinute = (date?: dayjs.ConfigType): number =>
  dayjs(date).minute()

export const getSecond = (date?: dayjs.ConfigType): number =>
  dayjs(date).second()

export const getMillisecond = (date?: dayjs.ConfigType): number =>
  dayjs(date).millisecond()

export const setYear = (date: dayjs.ConfigType, year: number) =>
  dayjs(date).year(year)

export const setMonth = (date: dayjs.ConfigType, month: number) =>
  dayjs(date).month(month)

export const setDate = (date: dayjs.ConfigType, dateNum: number) =>
  dayjs(date).date(dateNum)

export const setHour = (date: dayjs.ConfigType, hour: number) =>
  dayjs(date).hour(hour)

export const setMinute = (date: dayjs.ConfigType, minute: number) =>
  dayjs(date).minute(minute)

export const setSecond = (date: dayjs.ConfigType, second: number) =>
  dayjs(date).second(second)

export const setMillisecond = (date: dayjs.ConfigType, millisecond: number) =>
  dayjs(date).millisecond(millisecond)

export const startOfDay = (date?: dayjs.ConfigType) =>
  dayjs(date).startOf('day')

export const endOfDay = (date?: dayjs.ConfigType) => dayjs(date).endOf('day')

export const startOfWeek = (date?: dayjs.ConfigType) =>
  dayjs(date).startOf('week')

export const endOfWeek = (date?: dayjs.ConfigType) => dayjs(date).endOf('week')

export const startOfMonth = (date?: dayjs.ConfigType) =>
  dayjs(date).startOf('month')

export const endOfMonth = (date?: dayjs.ConfigType) =>
  dayjs(date).endOf('month')

export const startOfYear = (date?: dayjs.ConfigType) =>
  dayjs(date).startOf('year')

export const endOfYear = (date?: dayjs.ConfigType) => dayjs(date).endOf('year')

export const toTimestamp17 = (date?: dayjs.ConfigType): string => {
  const d = dayjs(date)
  if (!d.isValid()) {
    throw new Error('Invalid date input')
  }
  return d.format('YYYYMMDDHHmmssSSS')
}

export const fromTimestamp17 = (timestamp: string): Date => {
  if (!timestamp || timestamp.length !== 17) {
    throw new Error('Invalid timestamp: must be 17 characters')
  }
  const year = parseInt(timestamp.substring(0, 4), 10)
  const month = parseInt(timestamp.substring(4, 6), 10) - 1
  const day = parseInt(timestamp.substring(6, 8), 10)
  const hour = parseInt(timestamp.substring(8, 10), 10)
  const minute = parseInt(timestamp.substring(10, 12), 10)
  const second = parseInt(timestamp.substring(12, 14), 10)
  const millisecond = parseInt(timestamp.substring(14, 17), 10)
  const date = new Date(year, month, day, hour, minute, second, millisecond)
  if (isNaN(date.getTime())) {
    throw new Error('Invalid timestamp: cannot convert to valid date')
  }
  return date
}

export const formatTimestamp17 = (
  timestamp: string,
  formatStr?: string,
): string => {
  const date = fromTimestamp17(timestamp)
  return dayjs(date).format(formatStr || 'YYYY-MM-DD HH:mm:ss.SSS')
}

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD')
}

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('HH:mm:ss')
}

export default dayjs
