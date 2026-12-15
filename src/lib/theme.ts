export const theme = {
  bloodRed: '#B42332',
  healthGreen: '#0F5132',
  careCream: '#F8F8F8',
  charcoal: '#1F1F1F',
  white: '#FFFFFF',
} as const;

export type ThemeKey = keyof typeof theme;
