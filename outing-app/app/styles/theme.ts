import { COLORS, SPACING, FONT_SIZES } from '../utils/constants';

export const theme = {
  colors: COLORS,
  spacing: SPACING,
  fontSize: FONT_SIZES,
  borderRadius: {
    sm: 6,
    md: 8,
    lg: 12,
    full: 9999,
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
  },
};

export type Theme = typeof theme;

