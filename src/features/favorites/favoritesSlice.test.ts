import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { createAppStore } from '../../app/store';
import {
  loadFavorites,
  retrySave,
  toggleFavorite,
  undoFavorite,
} from './favoritesSlice';

const storage = createAsyncStorage('catalog');
const item = {
  id: 8,
  title: 'Test',
  price: 10,
  description: '',
  images: [],
  thumbnail: '',
};

beforeEach(() => jest.clearAllMocks());

test('deshacer un alta también la quita del almacenamiento', async () => {
  const store = createAppStore();
  await store.dispatch(loadFavorites());
  store.dispatch(toggleFavorite(item));
  store.dispatch(undoFavorite());
  await new Promise<void>(resolve => setImmediate(resolve));
  expect(store.getState().favorites.entities).toEqual({});
  expect(storage.setItem).toHaveBeenLastCalledWith('favorites.v1', '[]');
});

test('deshace solo el último cambio y persiste el producto original', async () => {
  const store = createAppStore();
  await store.dispatch(loadFavorites());
  store.dispatch(toggleFavorite(item));
  const another = { ...item, id: 9 };
  store.dispatch(toggleFavorite(another));
  store.dispatch(toggleFavorite({ ...item, price: 20 }));
  store.dispatch(undoFavorite());
  store.dispatch(undoFavorite());
  await new Promise<void>(resolve => setImmediate(resolve));
  expect(store.getState().favorites.entities).toEqual({ 8: item, 9: another });
  expect(storage.setItem).toHaveBeenLastCalledWith(
    'favorites.v1',
    JSON.stringify([item, another]),
  );
  expect(storage.setItem).toHaveBeenCalledTimes(4);
});

test('retries a failed write without toggling the favorite again', async () => {
  const store = createAppStore();
  await store.dispatch(loadFavorites());
  jest.mocked(storage.setItem).mockRejectedValueOnce(new Error('Full disk'));
  store.dispatch(toggleFavorite(item));
  await new Promise<void>(resolve => setImmediate(resolve));
  expect(store.getState().favorites.saveFailed).toBe(true);
  store.dispatch(retrySave());
  await new Promise<void>(resolve => setImmediate(resolve));
  expect(store.getState().favorites.saveFailed).toBe(false);
  expect(storage.setItem).toHaveBeenLastCalledWith(
    'favorites.v1',
    JSON.stringify([item]),
  );
  expect(store.getState().favorites.entities[8]).toEqual(item);
});

test('does not overwrite unreadable favorites or allow edits before hydration', async () => {
  const store = createAppStore();
  store.dispatch(toggleFavorite(item));
  jest.mocked(storage.getItem).mockResolvedValueOnce('invalid');
  await store.dispatch(loadFavorites());
  store.dispatch(toggleFavorite(item));
  expect(store.getState().favorites).toMatchObject({
    entities: {},
    status: 'failed',
  });
  expect(storage.setItem).not.toHaveBeenCalled();
});

test('hydrates by ID and serializes writes after rapid changes', async () => {
  const store = createAppStore();
  jest.mocked(storage.getItem).mockResolvedValueOnce(JSON.stringify([item]));
  await store.dispatch(loadFavorites());
  expect(store.getState().favorites.entities[8]).toEqual(item);
  let release!: () => void;
  const pending = new Promise<void>(resolve => {
    release = resolve;
  });
  jest.mocked(storage.setItem).mockReturnValueOnce(pending);
  store.dispatch(toggleFavorite(item));
  store.dispatch(toggleFavorite(item));
  await Promise.resolve();
  expect(storage.setItem).toHaveBeenCalledTimes(1);
  release();
  await new Promise<void>(resolve => setImmediate(resolve));
  expect(storage.setItem).toHaveBeenLastCalledWith(
    'favorites.v1',
    JSON.stringify([item]),
  );
  expect(storage.setItem).toHaveBeenCalledTimes(2);
});
