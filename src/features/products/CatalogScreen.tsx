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
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { RootStack } from '../../app/navigation';
import { color, space, type } from '../../shared/theme';
import { Icon, Sky } from '../../shared/Visuals';
import { selectFavorites } from '../favorites/favoritesSlice';
import { fetchProducts } from './productsSlice';
import { ProductRow } from './ProductView';
import type { Product } from './types';

export function HomeScreen() {
  return <CatalogScreen favorites={false} />;
}
export function FavoritesScreen() {
  return <CatalogScreen favorites />;
}

function Separator() {
  return <View style={styles.separator} />;
}
function CatalogScreen({ favorites }: { favorites: boolean }) {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const insets = useSafeAreaInsets();
  const catalog = useAppSelector(s => s.products);
  const saved = useAppSelector(selectFavorites);
  const items = favorites ? saved : catalog.items;
  const [input, setInput] = useState('');
  const query = input.trim();
  const list = useRef<FlatList<Product>>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [titleHeight, setTitleHeight] = useState(0);
  const collapse =
    !favorites && titleHeight > 0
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
  const active = useRef<{ abort: () => void } | null>(null);
  const initial = useRef(true);
  useEffect(() => {
    if (favorites) return;
    const run = () => {
      scrollY.setValue(0);
      list.current?.scrollToOffset({ offset: 0, animated: false });
      active.current = dispatch(fetchProducts({ query }));
    };
    const timer = initial.current ? undefined : setTimeout(run, 300);
    if (initial.current) run();
    initial.current = false;
    return () => {
      clearTimeout(timer);
      active.current?.abort();
    };
  }, [dispatch, favorites, query, scrollY]);

  const pending = query !== catalog.query;
  const busy =
    !favorites &&
    (catalog.status === 'loading' || catalog.status === 'idle' || pending);
  const loadMore = () => {
    if (
      !favorites &&
      !pending &&
      catalog.hasMore &&
      catalog.status === 'succeeded'
    ) {
      active.current = dispatch(fetchProducts({ mode: 'append' }));
    }
  };
  const refresh = () => {
    if (pending || (catalog.operation === 'refresh' && busy)) return;
    active.current?.abort();
    active.current = dispatch(fetchProducts({ mode: 'refresh' }));
  };
  const failed = !favorites && !pending && catalog.status === 'failed';
  const retry = () => {
    active.current = dispatch(
      fetchProducts(
        catalog.operation === 'append'
          ? { mode: 'append' }
          : { mode: 'refresh' },
      ),
    );
  };
  return (
    <View style={styles.root}>
      <Sky />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <Animated.View style={[styles.clip, collapse]}>
          <View
            style={styles.header}
            onLayout={event => setTitleHeight(event.nativeEvent.layout.height)}
          >
            <Text accessibilityRole="header" style={type.heading}>
              {favorites ? 'Favoritos' : 'Productos'}
              <Text style={styles.dot}>.</Text>
            </Text>
            {favorites && (
              <Text style={[type.label, styles.count]}>{saved.length}</Text>
            )}
          </View>
        </Animated.View>
        {!favorites && (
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
        )}
        <FlatList
          ref={list}
          data={items}
          keyExtractor={item => String(item.id)}
          keyboardShouldPersistTaps="handled"
          onScroll={event =>
            scrollY.setValue(event.nativeEvent.contentOffset.y)
          }
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: space.navClearance + insets.bottom },
          ]}
          renderItem={({ item }) => (
            <ProductRow
              product={item}
              onOpen={() => navigation.navigate('Detail', { product: item })}
            />
          )}
          ItemSeparatorComponent={Separator}
          onEndReached={loadMore}
          onEndReachedThreshold={0.35}
          onRefresh={favorites ? undefined : refresh}
          refreshing={
            !favorites &&
            catalog.status === 'loading' &&
            catalog.operation === 'refresh'
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              {busy ? (
                <ActivityIndicator
                  accessibilityLabel="Cargando productos"
                  size="large"
                  color={color.blue}
                />
              ) : failed ? null : (
                <>
                  <Icon
                    name={favorites ? 'heart' : 'search'}
                    tint={color.blue}
                  />
                  <Text style={type.title}>
                    {favorites ? 'Aún no tenés favoritos' : 'Sin resultados'}
                  </Text>
                  <Text style={[type.body, styles.center]}>
                    {favorites
                      ? 'Tocá el corazón de un producto para guardarlo acá.'
                      : 'Probá con otro título.'}
                  </Text>
                </>
              )}
            </View>
          }
          ListFooterComponent={
            failed ? (
              <View style={styles.feedback}>
                <Text accessibilityRole="alert" style={type.body}>
                  {catalog.error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={retry}
                  style={styles.retry}
                >
                  <Text style={[type.label, styles.white]}>Reintentar</Text>
                </Pressable>
              </View>
            ) : busy && items.length > 0 && catalog.operation === 'append' ? (
              <ActivityIndicator color={color.blue} />
            ) : undefined
          }
        />
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.white },
  safe: { flex: 1, paddingHorizontal: space.gutter },
  clip: { overflow: 'hidden' },
  header: {
    flexShrink: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  dot: { color: color.coral },
  count: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: color.white,
    color: color.blue,
  },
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
  content: { flexGrow: 1 },
  separator: { height: 1, backgroundColor: color.line, marginLeft: 92 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  center: { textAlign: 'center' },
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
