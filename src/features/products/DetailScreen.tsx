import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useAnimatedValue,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { ProgressiveBlurView } from '@sbaiahmed1/react-native-blur';
import { GlassBackground } from '../../shared/GlassBackground';
import type { RootStack } from '../../app/navigation';
import { color, type } from '../../shared/theme';
import { Icon, Sky } from '../../shared/Visuals';
import { FavoriteButton, Price } from './ProductView';
import { ProductGallery } from './ProductGallery';

export function DetailScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStack, 'Detail'>) {
  const { product } = route.params;
  const { top, left } = useSafeAreaInsets();
  const headerHeight = top + 60;
  const scrollY = useAnimatedValue(0);
  const opacity = scrollY.interpolate({
    inputRange: [0, 48],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  return (
    <View style={styles.root}>
      <Sky detail />
      <SafeAreaView style={styles.root} edges={['left', 'right']}>
        <Animated.ScrollView
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true },
          )}
          contentContainerStyle={[styles.content, { paddingTop: headerHeight }]}
        >
          <View style={styles.hero}>
            <ProductGallery
              key={product.id}
              images={product.images}
              thumbnail={product.thumbnail}
              title={product.title}
            />
          </View>
          <View style={styles.sheet}>
            <Text style={[type.heading, styles.name]}>{product.title}</Text>
            <Price value={product.price} large />
            <Text style={[type.title, styles.heading]}>Descripción</Text>
            <Text style={type.body}>{product.description}</Text>
          </View>
        </Animated.ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <FavoriteButton product={product} detail />
        </SafeAreaView>
      </SafeAreaView>
      <Animated.View
        pointerEvents="none"
        style={[styles.header, { height: headerHeight, opacity }]}
      >
        <ProgressiveBlurView
          style={StyleSheet.absoluteFill}
          direction="blurredTopClearBottom"
          blurType="light"
          blurAmount={18}
          startOffset={top / headerHeight}
        />
      </Animated.View>
      <Pressable
        accessibilityLabel="Volver"
        accessibilityRole="button"
        onPress={() => navigation.goBack()}
        style={[styles.back, { top: top + 6, left: left + 20 }]}
      >
        <GlassBackground amount={12} tint="#FFFFFFBD" style={styles.glass} />
        <Icon name="back" tint={color.heading} />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1 },
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  glass: { borderRadius: 24, borderWidth: 1, borderColor: '#FFFFFFAA' },
  back: {
    position: 'absolute',
    width: 48,
    height: 48,
    boxShadow: '0 2px 5px #1628500D',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    zIndex: 1,
    marginBottom: -58,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 22,
    paddingTop: 70,
    backgroundColor: color.white,
    gap: 8,
  },
  name: { fontSize: 26 },
  heading: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: color.line,
  },
  footer: {
    backgroundColor: color.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
});
