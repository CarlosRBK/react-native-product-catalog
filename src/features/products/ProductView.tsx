import { useState, useRef, useEffect } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { color, space, type } from '../../shared/theme';
import { Icon } from '../../shared/Visuals';
import { useReducedMotion } from '../../shared/useReducedMotion';
import { toggleFavorite } from '../favorites/favoritesSlice';
import type { Product } from './types';

const amount = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function Price({
  value,
  large = false,
}: {
  value: number;
  large?: boolean;
}) {
  return (
    <Text style={[type.price, large && styles.bigPrice]}>
      <Text style={[styles.currency, large && styles.largeCurrency]}>US$</Text>{' '}
      {amount.format(value)}
    </Text>
  );
}
export function ProductImage({ uri }: { uri: string }) {
  const [failed, setFailed] = useState('');
  return uri && uri !== failed ? (
    <Image
      resizeMode="contain"
      source={{ uri }}
      style={styles.image}
      onError={() => setFailed(uri)}
    />
  ) : (
    <Icon name="image" />
  );
}
export function FavoriteButton({
  product,
  detail = false,
}: {
  product: Product;
  detail?: boolean;
}) {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(s => Boolean(s.favorites.entities[product.id]));
  const ready = useAppSelector(s => s.favorites.status === 'ready');
  const reduced = useReducedMotion();
  const beat = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) beat.setValue(1);
    return () => beat.stopAnimation();
  }, [beat, reduced]);
  function toggle() {
    dispatch(toggleFavorite(product));
    if (reduced) return;
    beat.setValue(0);
    Animated.timing(beat, {
      toValue: 1,
      duration: 340,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }
  const scale = beat.interpolate({
    inputRange: [0, 0.44, 0.75, 1],
    outputRange: [0.8, 1.2, 0.96, 1],
  });
  const label = saved ? 'Quitar de favoritos' : 'Agregar a favoritos';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: saved, disabled: !ready }}
      accessibilityLabel={`${label}: ${product.title}`}
      disabled={!ready}
      onPress={toggle}
      style={({ pressed }) => [
        styles.heart,
        detail && styles.action,
        detail && saved && styles.saved,
        (pressed || !ready) && styles.dim,
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon
          name="heart"
          tint={saved ? color.strong : detail ? color.white : color.muted}
          fill={saved ? color.coral : 'none'}
        />
      </Animated.View>
      {detail && (
        <Text style={[type.title, !saved && styles.white]}>
          {saved ? 'En favoritos' : label}
        </Text>
      )}
    </Pressable>
  );
}
export function ProductRow({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: () => void;
}) {
  const compact = useWindowDimensions().width <= 345;
  const reduced = useReducedMotion();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        style={({ pressed }) => [
          styles.open,
          compact && styles.compactOpen,
          pressed && styles.dim,
          pressed && !reduced && styles.pressed,
        ]}
      >
        <View style={[styles.thumbnail, compact && styles.compactThumbnail]}>
          <ProductImage uri={product.thumbnail} />
        </View>
        <View style={styles.copy}>
          <Text
            numberOfLines={2}
            style={[type.title, styles.title, compact && styles.compactTitle]}
          >
            {product.title}
          </Text>
          <Price value={product.price} />
        </View>
      </Pressable>
      <FavoriteButton product={product} />
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  open: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.gap,
    paddingVertical: space.gap,
  },
  copy: { flex: 1, gap: 5 },
  currency: { fontSize: 12.5, fontWeight: '600', letterSpacing: 0 },
  largeCurrency: { fontSize: 18 },
  compactOpen: { gap: 12, paddingVertical: 12 },
  compactThumbnail: { width: 74 },
  compactTitle: { fontSize: 15, lineHeight: 20 },
  title: { fontSize: 15.5, lineHeight: 21, letterSpacing: -0.27 },
  thumbnail: {
    width: 86,
    aspectRatio: 1,
    borderRadius: 18,
    backgroundColor: '#F2F6FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '94%', height: '94%' },
  heart: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: {
    backgroundColor: color.blue,
    minHeight: 52,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
  },
  saved: { backgroundColor: color.soft },
  dim: { opacity: 0.65 },
  pressed: { transform: [{ scale: 0.97 }] },
  white: { color: color.white },
  bigPrice: { fontSize: 25 },
});
