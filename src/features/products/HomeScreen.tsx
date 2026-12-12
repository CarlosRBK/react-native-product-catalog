import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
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
  const [titleHeight, setTitleHeight] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    scrollY.setValue(0);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [query, scrollY]);
  const collapse =
    !reduced && titleHeight > 0
      ? {
          height: scrollY.interpolate({
            inputRange: [0, titleHeight],
            outputRange: [titleHeight, 0],
            extrapolate: 'clamp',
          }),
          opacity: scrollY.interpolate({
            inputRange: [0, titleHeight],
            outputRange: [1, 0],
            extrapolate: 'clamp',
          }),
        }
      : undefined;

  return (
    <ProductList
      ref={list}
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
      <Animated.View style={[styles.clip, collapse]}>
        <View
          style={styles.header}
          onLayout={event => setTitleHeight(event.nativeEvent.layout.height)}
        >
          <Text accessibilityRole="header" style={type.heading}>
            Productos<Text style={styles.dot}>.</Text>
          </Text>
        </View>
      </Animated.View>
      <View style={styles.search}>
        <Icon name="search" />
        <TextInput
          accessibilityLabel="Buscar por título"
          placeholder="Buscar por título"
          placeholderTextColor={color.muted}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          value={input}
          onChangeText={setInput}
          style={[type.body, styles.input]}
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
        <View style={styles.feedback}>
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
    </ProductList>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  header: { flexShrink: 0, paddingVertical: 14 },
  dot: { color: color.coral },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    backgroundColor: '#FFFFFFEB',
    borderRadius: 30,
    minHeight: 50,
    marginBottom: 10,
  },
  input: { flex: 1, color: color.ink, minHeight: 48 },
  clear: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  feedback: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  retry: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: color.blue,
  },
  white: { color: color.white },
});
