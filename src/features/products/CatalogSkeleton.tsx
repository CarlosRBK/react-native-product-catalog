import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useReducedMotion } from '../../shared/useReducedMotion';

export function CatalogSkeleton() {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const shimmer = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1600,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );
    shimmer.start();
    return () => shimmer.stop();
  }, [progress, reduced]);
  const compact = width <= 345;
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Cargando productos"
      style={styles.container}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <View key={i} style={[styles.row, compact && styles.compact]}>
          <View style={[styles.photo, compact && styles.small]} />
          <View style={styles.copy}>
            <View style={[styles.line, i % 2 === 1 && styles.long]} />
            <View style={[styles.line, styles.price]} />
          </View>
          <View style={styles.dot} />
        </View>
      ))}
      {!reduced && (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}
        >
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="shine" x1="0%" x2="100%" y1="0%" y2="0%">
                <Stop offset="0" stopColor="white" stopOpacity={0} />
                <Stop offset="0.5" stopColor="white" stopOpacity={0.6} />
                <Stop offset="1" stopColor="white" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#shine)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  compact: { gap: 12, paddingVertical: 12 },
  photo: {
    width: 86,
    height: 86,
    borderRadius: 18,
    backgroundColor: '#EDF1F7',
  },
  small: { width: 74, height: 74 },
  copy: { flex: 1, gap: 18 },
  line: {
    height: 13,
    width: '80%',
    borderRadius: 8,
    backgroundColor: '#EDF1F7',
  },
  long: { width: '96%' },
  price: { width: '44%' },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginHorizontal: 6,
    backgroundColor: '#EDF1F7',
  },
});
