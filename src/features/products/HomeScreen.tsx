import { useEffect, useRef, useState } from 'react';
import { BlurView } from '@sbaiahmed1/react-native-blur';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { color, type } from '../../shared/theme';
import { Icon } from '../../shared/Visuals';
import { useReducedMotion } from '../../shared/useReducedMotion';
import { ProductList } from './ProductList';
import { useProducts } from './useProducts';
import type { Product } from './types';

export function HomeScreen() {
  const {
    input,
    setInput,
    query,
    items,
    loadMore,
    refresh,
    retry,
    loading,
    refreshing,
    appending,
    error,
  } = useProducts();
  const list = useRef<FlatList<Product>>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [focused, setFocused] = useState(false);
  const { fontScale } = useWindowDimensions();
  const titleHeight = 68 + 40 * Math.max(0, fontScale - 1);
  const searchHeight = Math.max(50, Math.ceil(24 * fontScale) + 18);
  const [errorHeight, setErrorHeight] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    scrollY.setValue(0);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [query, scrollY]);
  const translateY = reduced
    ? 0
    : scrollY.interpolate({
        inputRange: [0, titleHeight - 10],
        outputRange: [0, 10 - titleHeight],
        extrapolate: 'clamp',
      });
  const opacity = reduced
    ? 1
    : scrollY.interpolate({
        inputRange: [0, 45],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      });
  const headerSpace =
    titleHeight + searchHeight + 13 + (error ? errorHeight : 0);

  return (
    <ProductList
      ref={list}
      headerSpace={headerSpace}
      progressViewOffset={headerSpace}
      data={items}
      onScroll={event => scrollY.setValue(event.nativeEvent.contentOffset.y)}
      onEndReached={loadMore}
      onRefresh={refresh}
      refreshing={refreshing}
      ListEmptyComponent={
        <View style={styles.empty}>
          {loading ? (
            <ActivityIndicator
              accessibilityLabel="Cargando productos"
              size="large"
              color={color.blue}
            />
          ) : (
            !error && (
              <>
                <Icon name="search" tint={color.blue} />
                <Text style={type.title}>Sin resultados</Text>
                <Text style={type.body}>Probá con otro título.</Text>
              </>
            )
          )}
        </View>
      }
      ListFooterComponent={
        appending ? <ActivityIndicator color={color.blue} /> : undefined
      }
    >
      <Animated.View
        pointerEvents="box-none"
        style={[styles.overlay, { transform: [{ translateY }] }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fade,
            {
              opacity: scrollY.interpolate({
                inputRange: [0, 58],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
            },
          ]}
        >
          <Svg width="100%" height={titleHeight + searchHeight + 20}>
            <Defs>
              <LinearGradient id="topFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0" stopColor={color.sky} />
                <Stop offset="0.54" stopColor="#C1DAFF" />
                <Stop offset="1" stopColor={color.haze} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#topFade)" />
          </Svg>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[styles.header, { height: titleHeight, opacity }]}
        >
          <Text accessibilityRole="header" style={type.heading}>
            Productos<Text style={styles.dot}>.</Text>
          </Text>
        </Animated.View>
        <View
          style={[
            styles.search,
            { height: searchHeight },
            focused && styles.focused,
          ]}
        >
          <View pointerEvents="none" style={styles.glass}>
            <BlurView
              blurType="light"
              blurAmount={16}
              overlayColor={focused ? color.white : '#FFFFFFD4'}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <Icon name="search" tint={focused ? color.blue : color.muted} />
          <TextInput
            accessibilityLabel="Buscar por título"
            placeholder="Buscar por título"
            placeholderTextColor="#526584"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            value={input}
            onChangeText={setInput}
            style={[type.body, styles.input, !input && styles.placeholder]}
          />
          {!!input && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
              onPress={() => setInput('')}
              style={styles.clear}
            >
              <Icon name="clear" />
            </Pressable>
          )}
        </View>
        {error && (
          <View
            style={styles.feedback}
            onLayout={event => setErrorHeight(event.nativeEvent.layout.height)}
          >
            <Text accessibilityRole="alert" style={type.body}>
              {error}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={styles.retry}
            >
              <Text style={[type.label, styles.white]}>Reintentar</Text>
            </Pressable>
          </View>
        )}
      </Animated.View>
    </ProductList>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  fade: { position: 'absolute', left: -20, right: -20, top: 0 },
  header: { justifyContent: 'center' },
  dot: { color: color.coral },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    borderColor: '#FFFFFFB3',
    borderWidth: 1,
    borderRadius: 26,
    marginTop: 2,
    boxShadow: '0 4px 14px #1E418C0B',
  },
  glass: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderRadius: 25,
  },
  focused: { borderColor: color.blue },
  placeholder: { fontSize: 15 },
  input: {
    flex: 1,
    color: color.ink,
    minHeight: 48,
    fontWeight: '500',
    paddingVertical: 0,
  },
  clear: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  feedback: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: color.light,
    borderRadius: 18,
  },
  retry: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: color.blue,
  },
  white: { color: color.white },
});
