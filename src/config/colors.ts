/**
 * Centralized color configuration for the workflow application.
 * All color definitions used across the application should be defined here.
 */

/**
 * Color mapping for data types displayed in node badges.
 * Used to visually distinguish between different variable types.
 */
export const DATA_TYPE_COLORS: Record<string, string> = {
  string: '#52c41a',
  number: '#1890ff',
  boolean: '#fa8c16',
  object: '#722ed1',
  array: '#eb2f96',
  any: '#8c8c8c'
}

/**
 * HTTP method colors for displaying method badges in HTTP request nodes.
 */
export const HTTP_METHOD_COLORS: Record<string, string> = {
  GET: '#52c41a',
  POST: '#1890ff',
  PUT: '#fa8c16',
  DELETE: '#ff4d4f',
  PATCH: '#722ed1'
}

/**
 * Delay unit labels for displaying delay time in delay logic nodes.
 */
export const DELAY_UNIT_LABELS: Record<string, string> = {
  milliseconds: '毫秒',
  seconds: '秒',
  minutes: '分钟'
}

/**
 * Common color palette used throughout the application.
 */
export const COLORS = {
  success: '#52c41a',
  primary: '#1890ff',
  warning: '#fa8c16',
  danger: '#ff4d4f',
  purple: '#722ed1',
  pink: '#eb2f96',
  gray: '#8c8c8c',
  lightGray: '#f5f5f5',
  border: '#e8e8e8',
  text: '#595959',
  textSecondary: '#8c8c8c'
} as const

/**
 * Node style colors for node rendering.
 */
export const NODE_COLORS = {
  start: {
    fill: '#f6ffed',
    stroke: '#52c41a',
    iconColor: '#52c41a',
    headerBg: '#d9f7be'
  },
  end: {
    fill: '#fff1f0',
    stroke: '#ff4d4f',
    iconColor: '#ff4d4f',
    headerBg: '#ffccc7'
  },
  output: {
    fill: '#e6f7ff',
    stroke: '#1890ff',
    iconColor: '#1890ff',
    headerBg: '#bae7ff'
  },
  logic: {
    fill: '#fff7e6',
    stroke: '#fa8c16',
    iconColor: '#fa8c16',
    headerBg: '#ffe7ba'
  },
  custom: {
    fill: '#fafafa',
    stroke: '#8c8c8c',
    iconColor: '#8c8c8c',
    headerBg: '#f0f0f0'
  }
} as const

/**
 * UI component colors for menus, badges, and other UI elements.
 */
export const UI_COLORS = {
  background: {
    light: '#fafafa',
    lighter: '#f5f5f5',
    lightest: '#f0f0f0'
  },
  text: {
    primary: '#262626',
    secondary: '#595959',
    muted: '#8c8c8c'
  },
  border: {
    default: '#e8e8e8',
    light: '#e2e8f0'
  },
  icon: {
    default: '#64748b',
    hover: '#334155'
  },
  status: {
    true: '#52c41a',
    false: '#ff4d4f',
    default: '#fa8c16'
  }
} as const

/**
 * Shadow configurations for UI elements.
 */
export const SHADOWS = {
  small: '0 2px 8px rgba(140, 140, 140, 0.15)',
  medium: '0 4px 16px rgba(140, 140, 140, 0.25)',
  hover: '0 4px 16px rgba(24, 144, 255, 0.25)',
  panel: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  selected: '0 0 0 2px rgba(24, 144, 255, 0.2)'
} as const
