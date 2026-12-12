import { space } from '../../shared/theme';

export function rowLayout(width: number) {
  const compact = width <= 345;
  const size = compact ? 74 : 86;
  const gap = compact ? 12 : space.gap;
  return {
    compact,
    spacing: { gap, paddingVertical: gap },
    thumbnail: { width: size, height: size, borderRadius: 18 },
    separator: { marginLeft: size + gap },
  };
}
