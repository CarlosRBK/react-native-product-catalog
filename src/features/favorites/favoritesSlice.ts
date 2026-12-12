import {
  createAsyncThunk,
  createListenerMiddleware,
  createSelector,
  createSlice,
  isAnyOf,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { Product } from '../products/types';
import { readFavorites, writeFavorites } from './favoritesStorage';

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
    const items = await readFavorites();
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
  let queue = Promise.resolve();
  listener.startListening({
    matcher: isAnyOf(toggleFavorite, retrySave),
    effect: (_, api) => {
      const state = api.getState();
      if (state.favorites.status !== 'ready') return;
      const snapshot = selectFavorites(state);
      queue = queue.then(async () => {
        try {
          await writeFavorites(snapshot);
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
