import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { color, type } from '../../shared/theme';
import { dismissChange, undoFavorite } from './favoritesSlice';

export function FavoriteNotice() {
  const change = useAppSelector(state => state.favorites.lastChange);
  const dispatch = useAppDispatch();
  const { bottom } = useSafeAreaInsets();
  useEffect(() => {
    if (!change) return;
    const timeout = setTimeout(() => dispatch(dismissChange()), 4000);
    return () => clearTimeout(timeout);
  }, [change, dispatch]);
  if (!change) return null;
  return (
    <View style={[styles.notice, { bottom: bottom + 104 }]}>
      <Text
        accessibilityLiveRegion="polite"
        style={[type.label, styles.message]}
      >
        {change.previous ? 'Ya no está en favoritos' : 'Guardado en favoritos'}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => dispatch(undoFavorite())}
        style={styles.button}
      >
        <Text style={[type.label, styles.undo]}>Deshacer</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  notice: {
    position: 'absolute',
    left: 18,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 15,
    backgroundColor: '#15223A',
    boxShadow: '0 6px 18px #17233C20',
  },
  message: { flex: 1, fontSize: 13, color: color.white, fontWeight: '500' },
  button: { minHeight: 48, justifyContent: 'center' },
  undo: { color: '#B4D3FF' },
});
