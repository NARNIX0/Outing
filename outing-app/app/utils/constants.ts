// Colors
export const COLORS = {
  PRIMARY_GREEN: '#e3b430',
  BROWN: '#b493cc',
  CREAM: '#ffffff',
  DARK_BROWN: '#b493cc',
  GRAY: '#999999',
  SUCCESS: '#4caf50',
  ERROR: '#c0152f',
  WHITE: '#ffffff',
  BLACK: '#000000',
};

// Categories
export const CATEGORIES = ['All', 'Music', 'Food', 'Sports', 'Art', 'Tech', 'Fitness'];

// Event Size Preferences
export const EVENT_SIZES = ['small', 'medium', 'large', 'any'] as const;

// Personality Types
export const PERSONALITY_TYPES = ['introvert', 'extrovert'] as const;

// Reminder Times
export const REMINDER_OPTIONS = [
  { label: '15 min before', ms: 900000 },
  { label: '30 min before', ms: 1800000 },
  { label: '1 hour before', ms: 3600000 },
  { label: '1 day before', ms: 86400000 },
];

// Spacing
export const SPACING = {
  XXS: 4,
  XS: 8,
  SM: 12,
  MD: 16,
  LG: 24,
  XL: 32,
};

// Typography
export const FONT_SIZES = {
  H1: 28,
  H2: 22,
  H3: 18,
  BODY: 16,
  CAPTION: 14,
  TINY: 12,
};

// Storage Keys
export const STORAGE_KEYS = {
  CURRENT_USER: 'outing:current_user',
  ALL_USERS: 'outing:all_users',
  ALL_EVENTS: 'outing:all_events',
  SESSION_TOKEN: 'outing:session_token',
};

