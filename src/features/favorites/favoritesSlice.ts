import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import {
  createAsyncThunk,
  createListenerMiddleware,
  createSelector,
  createSlice,
  isAnyOf,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { isProduct, type Product } from '../products/types';

export const storage = createAsyncStorage('catalog');
const key = 'favorites.v1';
type FavoritesState = {
  entities: Record<string, Product>;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  saveFailed: boolean;
};
type State = { favorites: FavoritesState };
const initialState: FavoritesState = {
  entities: {},
  status: 'idle',
  saveFailed: false,
};

export const loadFavorites = createAsyncThunk.withTypes<{ state: State }>()(
  'favorites/load',
  async () => {
    const raw = await storage.getItem(key);
    const items: unknown = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(items) || !items.every(isProduct))
      throw new Error('Invalid favorites');
    return Object.fromEntries(items.map(product => [product.id, product]));
  },
  {
    condition: (_, { getState }) =>
      ['idle', 'failed'].includes(getState().favorites.status),
  },
);

const slice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite(state, { payload }: PayloadAction<Product>) {
      if (state.status !== 'ready') return;
      if (state.entities[payload.id]) delete state.entities[payload.id];
      else state.entities[payload.id] = payload;
    },
    retrySave() {},
    saveResult(state, action: PayloadAction<boolean>) {
      state.saveFailed = !action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(loadFavorites.pending, state => {
      state.status = 'loading';
    });
    builder.addCase(loadFavorites.fulfilled, (state, action) => {
      state.entities = action.payload;
      state.status = 'ready';
    });
    builder.addCase(loadFavorites.rejected, state => {
      state.status = 'failed';
    });
  },
});
export const { toggleFavorite, retrySave } = slice.actions;
export default slice.reducer;
export const selectFavorites = createSelector(
  (state: State) => state.favorites.entities,
  entities => Object.values(entities),
);

export function createFavoritesListener() {
  const listener = createListenerMiddleware<State>();
  // Keep writes in dispatch order even if the native storage is slow.
  let queue = Promise.resolve();
  listener.startListening({
    matcher: isAnyOf(toggleFavorite, retrySave),
    effect: (_, api) => {
      const state = api.getState();
      if (state.favorites.status !== 'ready') return;
      const snapshot = selectFavorites(state);
      queue = queue.then(async () => {
        try {
          await storage.setItem(key, JSON.stringify(snapshot));
          api.dispatch(slice.actions.saveResult(true));
        } catch {
          api.dispatch(slice.actions.saveResult(false));
        }
      });
      return queue;
    },
  });
  return listener;
}
