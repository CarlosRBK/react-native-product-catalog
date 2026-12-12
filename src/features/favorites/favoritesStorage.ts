import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { isProduct, type Product } from '../products/types';

const storage = createAsyncStorage('catalog');
const key = 'favorites.v1';

export async function readFavorites(): Promise<Product[]> {
  const raw = await storage.getItem(key);
  if (raw === null) return [];
  const items: unknown = JSON.parse(raw);
  if (!Array.isArray(items) || !items.every(isProduct)) {
    throw new Error('Formato de favoritos inválido');
  }
  return items;
}

export function writeFavorites(items: Product[]) {
  return storage.setItem(key, JSON.stringify(items));
}
