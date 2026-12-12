import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { color, type } from '../../shared/theme';
import { Icon } from '../../shared/Visuals';
import { ProductList } from '../products/ProductList';
import { selectFavorites } from './favoritesSlice';

export function FavoritesScreen() {
  const items = useAppSelector(selectFavorites);
  const status = useAppSelector(state => state.favorites.status);
  return (
    <ProductList
      data={items}
      ListEmptyComponent={
        <View style={styles.empty}>
          {status === 'ready' ? (
            <>
              <Icon name="heart" tint={color.blue} />
              <Text style={type.title}>Aún no tenés favoritos</Text>
              <Text style={[type.body, styles.center]}>
                Tocá el corazón de un producto para guardarlo acá.
              </Text>
            </>
          ) : (
            status !== 'failed' && <ActivityIndicator color={color.blue} />
          )}
        </View>
      }
    >
      <View style={styles.header}>
        <Text accessibilityRole="header" style={type.heading}>
          Favoritos<Text style={styles.dot}>.</Text>
        </Text>
        {status === 'ready' && (
          <Text style={[type.label, styles.count]}>{items.length}</Text>
        )}
      </View>
    </ProductList>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  center: { textAlign: 'center' },
});
