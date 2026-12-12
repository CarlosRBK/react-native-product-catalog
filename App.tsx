import { useEffect } from 'react';
import { Pressable, StatusBar, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/app/store';
import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { Navigator } from './src/app/Navigator';
import { MotionProvider } from './src/shared/useReducedMotion';
import { FavoriteNotice } from './src/features/favorites/FavoriteNotice';
import {
  loadFavorites,
  retrySave,
} from './src/features/favorites/favoritesSlice';
import { color, type } from './src/shared/theme';

function FavoritesSync() {
  const dispatch = useAppDispatch();
  const readFailed = useAppSelector(s => s.favorites.status === 'failed');
  const writeFailed = useAppSelector(s => s.favorites.saveFailed);
  useEffect(() => {
    dispatch(loadFavorites());
  }, [dispatch]);
  if (!readFailed && !writeFailed) return null;
  return (
    <SafeAreaView edges={['top']} style={styles.notice}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          readFailed ? dispatch(loadFavorites()) : dispatch(retrySave())
        }
      >
        <Text style={type.label}>
          {readFailed
            ? 'No se pudieron leer los favoritos.'
            : 'No se guardaron los cambios.'}{' '}
          Reintentar
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  notice: { padding: 16, backgroundColor: color.soft },
});
export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <FavoritesSync />
        <MotionProvider>
          <Navigator />
          <FavoriteNotice />
        </MotionProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
