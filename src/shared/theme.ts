import { StyleSheet } from 'react-native';

export const color = {
  blue: '#1E418C',
  sky: '#A9CCFF',
  haze: '#D0E5FF',
  light: '#EDF6FF',
  ink: '#17233C',
  heading: '#102E65',
  muted: '#53617A',
  line: '#E8EDF4',
  coral: '#FF6B5E',
  strong: '#C83933',
  soft: '#FFF0EE',
  white: '#FFFFFF',
};
export const space = { gutter: 20, gap: 14, touch: 48, navClearance: 112 };
export const type = StyleSheet.create({
  heading: {
    fontFamily: 'Manrope',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.85,
    color: color.heading,
  },
  title: {
    fontFamily: 'Manrope',
    fontSize: 16,
    fontWeight: '600',
    color: color.ink,
  },
  body: {
    fontFamily: 'Manrope',
    fontSize: 16,
    lineHeight: 24,
    color: color.muted,
  },
  price: {
    fontFamily: 'Manrope',
    fontSize: 17,
    fontWeight: '700',
    color: color.blue,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontFamily: 'Manrope',
    fontSize: 14,
    fontWeight: '700',
    color: color.muted,
  },
});
