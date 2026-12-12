import { configureStore } from '@reduxjs/toolkit';
import products from '../features/products/productsSlice';

export const createAppStore = () => configureStore({ reducer: { products } });
export const store = createAppStore();
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
