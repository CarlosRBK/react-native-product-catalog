import { useRef, useState, type ComponentRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color } from '../../shared/theme';
import { ProductImage } from './ProductView';
import type { Product } from './types';

type Props = Pick<Product, 'images' | 'thumbnail' | 'title'>;

export function ProductGallery({ images, thumbnail, title }: Props) {
  const photos = [...new Set(images.filter(uri => uri.trim()))];
  const { left, right } = useSafeAreaInsets();
  const width = useWindowDimensions().width - left - right;
  const [index, setIndex] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  if (photos.length < 2) {
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={title}
        style={[styles.hero, styles.slide]}
      >
        <ProductImage uri={photos[0] || thumbnail} />
      </View>
    );
  }

  const pages = [photos[photos.length - 1], ...photos, photos[0]];
  return (
    <View style={styles.gallery}>
      <ScrollView
        key={width}
        ref={scroll}
        contentOffset={{ x: (index + 1) * width, y: 0 }}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        style={styles.hero}
        accessibilityLabel={`${title}, foto ${index + 1} de ${photos.length}`}
        onMomentumScrollEnd={event => {
          if (!width) return;
          const page = Math.round(event.nativeEvent.contentOffset.x / width);
          const next = (page - 1 + photos.length) % photos.length;
          setIndex(next);
          if (page === 0 || page === pages.length - 1) {
            scroll.current?.scrollTo({
              x: (next + 1) * width,
              animated: false,
            });
          }
        }}
      >
        {width > 0 &&
          pages.map((uri, i) => (
            <View key={`${i}-${uri}`} style={[styles.slide, { width }]}>
              <ProductImage uri={uri} />
            </View>
          ))}
      </ScrollView>
      <View style={styles.dots}>
        {photos.map((uri, i) => (
          <View key={uri} style={[styles.dot, i === index && styles.active]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 275, flexGrow: 0, flexShrink: 0 },
  slide: { alignItems: 'center', justifyContent: 'center' },
  gallery: { paddingBottom: 18 },
  dots: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: { height: 7, width: 7, borderRadius: 4, backgroundColor: '#CBD9ED' },
  active: { backgroundColor: color.blue, width: 16 },
});
