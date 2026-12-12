import { useEffect, useRef } from 'react';
import { BlurView } from '@sbaiahmed1/react-native-blur';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { color, type } from '../shared/theme';
import { Icon } from '../shared/Visuals';

export function FloatingTabBar({
  state,
  navigation,
  insets,
  reduced,
}: BottomTabBarProps & { reduced: boolean }) {
  const { width, fontScale } = useWindowDimensions();
  const barWidth = Math.min(296 * Math.max(1, fontScale), width - 32);
  const segment = (barWidth - 10) / 2;
  const progress = useRef(new Animated.Value(state.index)).current;
  useEffect(() => {
    if (reduced) {
      progress.setValue(state.index);
      return;
    }
    const animation = Animated.spring(progress, {
      toValue: state.index,
      overshootClamping: true,
      speed: 22,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, state.index, reduced]);
  return (
    <>
      <View
        pointerEvents="none"
        style={[styles.fade, { height: insets.bottom + 104 }]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="fade" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={color.white} stopOpacity={0} />
              <Stop offset="0.7" stopColor={color.white} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      <View
        style={[styles.bar, { bottom: insets.bottom + 13, width: barWidth }]}
      >
        <View pointerEvents="none" style={styles.glass}>
          <BlurView
            blurType="light"
            blurAmount={20}
            overlayColor="#FFFFFFAD"
            style={StyleSheet.absoluteFill}
          />
        </View>
        <Animated.View
          style={[
            styles.indicator,
            {
              width: segment,
              transform: [{ translateX: Animated.multiply(progress, segment) }],
            },
          ]}
        />
        {state.routes.map((route, index) => {
          const selected = index === state.index;
          const home = route.name === 'Products';
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!selected && !event.defaultPrevented)
              navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={onPress}
              style={styles.tab}
            >
              <Icon
                name={home ? 'grid' : 'heart'}
                tint={selected ? color.white : color.muted}
                fill={selected ? color.white : 'none'}
              />
              <Text
                style={[type.label, styles.label, selected && styles.active]}
              >
                {home ? 'Productos' : 'Favoritos'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  fade: { position: 'absolute', bottom: 0, width: '100%' },
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    padding: 5,
    borderRadius: 60,
    boxShadow: '0 2px 5px #132B5617, 0 10px 24px #132B561C',
  },
  glass: {
    ...StyleSheet.absoluteFill,
    borderRadius: 60,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FFFFFFDB',
  },
  indicator: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 50,
    backgroundColor: color.blue,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    flexDirection: 'row',
  },
  label: { flexShrink: 1 },
  active: { color: color.white },
});
