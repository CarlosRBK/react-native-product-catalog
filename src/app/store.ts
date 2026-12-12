import { configureStore } from '@reduxjs/toolkit';
import products from '../features/products/productsSlice';
import favorites, {
  createFavoritesListener,
} from '../features/favorites/favoritesSlice';

export const createAppStore = () =>
  configureStore({
    reducer: { products, favorites },
    middleware: getDefault =>
      getDefault().prepend(createFavoritesListener().middleware),
  });
export const store = createAppStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
