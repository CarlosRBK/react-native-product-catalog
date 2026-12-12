import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { color } from './theme';

const paths = {
  heart: 'M12 21 3.6 12.6C-2 6.5 6.2-1 12 6 17.8-1 26 6.5 20.4 12.6Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  back: 'M20 12H4m7-7-7 7 7 7',
  clear: 'M6 6l12 12M6 18 18 6',
  image: 'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4',
};
export function Icon({
  name,
  tint = color.muted,
  fill = 'none',
}: {
  name: keyof typeof paths;
  tint?: string;
  fill?: string;
}) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        fill={fill}
        stroke={tint}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Sky({ detail = false }: { detail?: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height={detail ? '100%' : 365}>
        <Defs>
          <RadialGradient
            id="sky"
            cx={detail ? '50%' : '46%'}
            cy={detail ? '0%' : '-11.5%'}
            rx={detail ? '115%' : '100%'}
            ry={detail ? '84%' : '100%'}
          >
            <Stop offset="0" stopColor={color.sky} />
            <Stop offset={detail ? '0.54' : '0.43'} stopColor={color.haze} />
            <Stop
              offset={detail ? '0.77' : '0.72'}
              stopColor={detail ? '#DFEEFF' : color.light}
            />
            <Stop offset="1" stopColor={detail ? color.light : color.white} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
    </View>
  );
}
