/**
 * UI configuration for the workflow application.
 * Contains size constants, animation durations, and other UI-related values.
 */

import { COLORS } from './colors'

/**
 * Node size configuration.
 */
export const NODE_SIZE = {
  MIN_HEIGHT: 100,
  MAX_HEIGHT: 500,
  DEFAULT_WIDTH: 240,
  MIN_WIDTH: 180,
  MAX_WIDTH: 400,
} as const

/**
 * Animation durations in milliseconds.
 */
export const ANIMATION = {
  DURATION_FAST: 150,
  DURATION_NORMAL: 200,
  DURATION_SLOW: 300,
  PULSE_DURATION: 1500,
  MENU_ENTER_DURATION: 200,
  MENU_EXIT_DURATION: 0,
  MENU_EASING_ENTER: 'cubic-bezier(0.16, 1, 0.3, 1)',
  MENU_EASING_EXIT: 'cubic-bezier(0.16, 1, 0.3, 1)',
  EDGE_DELETE_DURATION: 400,
  EDGE_FLASH_DURATION: 100,
  STAGGER_DELAY: 50,
  EDGE_FLOW_DURATION: 1000,
  EDGE_FLOW_DASH_SIZE: 10,
  EDGE_FLOW_GAP_SIZE: 5,
} as const

/**
 * Node running status indicator configuration.
 */
export const RUNNING_INDICATOR = {
  SIZE: 8,
  COLOR: COLORS.success,
} as const

/**
 * Dropdown menu configuration.
 */
export const DROPDOWN_MENU = {
  WIDTH: 200,
  HEIGHT: 180,
} as const

/**
 * Node layout configuration for initial positioning.
 */
export const NODE_LAYOUT = {
  HORIZONTAL_SPACING: 400,
  HORIZONTAL_SPACING_MIN: 480,
  HORIZONTAL_SPACING_MAX: 620,
  SPACING_RATIO: 0.35,
  VERTICAL_OFFSET: 0,
} as const
